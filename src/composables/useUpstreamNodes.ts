import { ref, watch, type Ref } from 'vue'
import type { InputVariable, OutputProperty } from '@/types/model/node'
import { DataType } from '@/types/model/node'

export interface UpstreamNode {
  id: string
  label: string
  type: string
  outputType: DataType
  outputProperties?: OutputProperty[]
  distance?: number
}

export interface CascaderOption {
  value: string
  label: string
  dataType?: DataType
  children?: CascaderOption[]
}

function convertInputVariablesToOutputProperties(inputVariables: InputVariable[]): OutputProperty[] {
  return inputVariables.map((variable) => ({
    id: variable.id,
    name: variable.name,
    type: variable.type,
    required: variable.required,
    children: variable.children ? convertInputVariablesToOutputProperties(variable.children) : undefined,
  }))
}

function buildNestedOptions(properties: OutputProperty[], parentPath: string = ''): CascaderOption[] {
  const options: CascaderOption[] = []

  for (const property of properties) {
    const fullPath = parentPath ? `${parentPath}.${property.name}` : property.name
    const option: CascaderOption = {
      value: fullPath,
      label: property.name,
      dataType: property.type,
    }

    if (property.type === DataType.OBJECT && property.children && property.children.length > 0) {
      option.children = buildNestedOptions(property.children, fullPath)
    }

    options.push(option)
  }

  return options
}

function buildPropertyOptions(node: UpstreamNode): CascaderOption[] {
  const options: CascaderOption[] = [
    {
      value: '',
      label: '整个节点输出',
      dataType: node.outputType,
    },
  ]

  if (node.outputType === DataType.OBJECT && node.outputProperties && node.outputProperties.length > 0) {
    const propertyOptions = buildNestedOptions(node.outputProperties)
    options.push(...propertyOptions)
  }

  return options
}

export function buildCascaderOptions(nodes: UpstreamNode[]): CascaderOption[] {
  return nodes.map((node) => ({
    value: node.id,
    label: node.label,
    dataType: node.outputType,
    children: buildPropertyOptions(node),
  }))
}

export function useUpstreamNodes(lf: Ref<any>, nodeId: Ref<string> | string) {
  const upstreamNodes = ref<UpstreamNode[]>([])

  const nodeIdValue = typeof nodeId === 'string' ? ref(nodeId) : nodeId

  function getAllUpstreamNodes(): UpstreamNode[] {
    if (!lf.value || !nodeIdValue.value) return []

    const graphData = lf.value.getGraphData() as any
    const edges = graphData.edges || []
    const nodes = graphData.nodes || []

    const visitedIds = new Set<string>()
    const result: UpstreamNode[] = []

    function findUpstreamNodes(currentNodeId: string, distance: number = 1) {
      const directUpstreamIds = edges
        .filter((edge: any) => edge.targetNodeId === currentNodeId)
        .map((edge: any) => edge.sourceNodeId)

      for (const sourceId of directUpstreamIds) {
        if (visitedIds.has(sourceId)) {
          continue
        }
        visitedIds.add(sourceId)

        const node = nodes.find((n: any) => n.id === sourceId)
        if (node) {
          const label = typeof node.text === 'string' ? node.text : node.text?.value || node.type
          const properties = node.properties || {}
          const nodeType = node.type
          const isStartNode = nodeType === 'start-node'

          let outputType = properties.outputDataType || DataType.ANY
          let outputProperties = properties.outputProperties || properties.outputDataConfig?.properties

          if (isStartNode) {
            const inputVars = properties.inputVariables || []
            if (inputVars.length > 0) {
              outputType = DataType.OBJECT
              outputProperties = convertInputVariablesToOutputProperties(inputVars)
            }
          }

          result.push({
            id: node.id,
            label,
            type: nodeType,
            outputType,
            outputProperties,
            distance,
          })

          findUpstreamNodes(sourceId, distance + 1)
        }
      }
    }

    findUpstreamNodes(nodeIdValue.value)

    return result.sort((a, b) => (a.distance || 0) - (b.distance || 0))
  }

  function refreshUpstreamNodes() {
    upstreamNodes.value = getAllUpstreamNodes()
  }

  watch(
    [lf, nodeIdValue],
    () => {
      refreshUpstreamNodes()
    },
    { immediate: true, deep: true }
  )

  return {
    upstreamNodes,
    refreshUpstreamNodes,
    getAllUpstreamNodes,
    buildCascaderOptions: () => buildCascaderOptions(upstreamNodes.value),
  }
}

export function useCascaderNavigation() {
  const activePath = ref<string[]>([])

  function getCurrentOptions(allOptions: CascaderOption[]): CascaderOption[] {
    if (activePath.value.length === 0) {
      return allOptions
    }

    let currentOptions = allOptions
    for (const pathValue of activePath.value) {
      const found = currentOptions.find((opt) => opt.value === pathValue)
      if (found && found.children) {
        currentOptions = found.children
      } else {
        return []
      }
    }

    return currentOptions
  }

  function navigateTo(option: CascaderOption): boolean {
    if (option.children && option.children.length > 0) {
      activePath.value = [...activePath.value, option.value]
      return false
    }
    return true
  }

  function goBack() {
    if (activePath.value.length > 0) {
      activePath.value = activePath.value.slice(0, -1)
    }
  }

  function reset() {
    activePath.value = []
  }

  function selectLeaf(option: CascaderOption): { nodeId: string; fieldPath: string } {
    const nodeId = activePath.value[0] || option.value
    const fieldPath = activePath.value.length > 1 
      ? activePath.value.slice(1).join('.') 
      : option.value

    return { nodeId, fieldPath }
  }

  return {
    activePath,
    getCurrentOptions,
    navigateTo,
    goBack,
    reset,
    selectLeaf,
  }
}
