import { ref, watch, type Ref } from 'vue'
import type { InputVariable, OutputProperty } from '@/types/model/node'
import { DataType } from '@/types/model/node'
import { useFlowStore } from '@/stores/flow'
import type { UpstreamNode, CascaderOption } from '@/types/composables/upstream'

export type { UpstreamNode, CascaderOption }

function convertInputVariablesToOutputProperties(
  inputVariables: InputVariable[],
): OutputProperty[] {
  return inputVariables.map((variable) => ({
    id: variable.id,
    name: variable.name,
    type: variable.type,
    required: variable.required,
    children: variable.children
      ? convertInputVariablesToOutputProperties(variable.children)
      : undefined,
  }))
}

export function buildNestedOptions(
  properties: OutputProperty[],
  parentPath: string = '',
  allowedDataTypes?: DataType[],
): CascaderOption[] {
  const options: CascaderOption[] = []

  for (const property of properties) {
    const fullPath = parentPath
      ? `${parentPath}.${property.name}`
      : property.name

    if (allowedDataTypes && !allowedDataTypes.includes(property.type)) {
      continue
    }

    const option: CascaderOption = {
      value: fullPath,
      label: property.name,
      dataType: property.type,
    }

    if (
      property.type === DataType.OBJECT &&
      property.children &&
      property.children.length > 0
    ) {
      const childOptions = buildNestedOptions(
        property.children,
        fullPath,
        allowedDataTypes,
      )
      if (allowedDataTypes && !allowedDataTypes.includes(DataType.OBJECT)) {
        option.children = childOptions
      } else {
        const selfOption: CascaderOption = {
          value: '',
          label: '(对象本身)',
          dataType: property.type,
        }
        option.children = [selfOption, ...childOptions]
      }
    }

    options.push(option)
  }

  return options
}

export const LOGIC_NODE_TYPES = ['condition-node', 'switch-node', 'delay-node']

function buildPropertyOptions(
  node: UpstreamNode,
  allowedDataTypes?: DataType[],
): CascaderOption[] {
  const options: CascaderOption[] = []

  if (
    node.outputType === DataType.OBJECT &&
    node.outputProperties &&
    node.outputProperties.length > 0
  ) {
    const propertyOptions = buildNestedOptions(
      node.outputProperties,
      '',
      allowedDataTypes,
    )
    options.push(...propertyOptions)
  } else if (node.outputProperties && node.outputProperties.length > 0) {
    const propertyOptions = buildNestedOptions(
      node.outputProperties,
      '',
      allowedDataTypes,
    )
    options.push(...propertyOptions)
  }

  return options
}

export function buildCascaderOptions(
  nodes: UpstreamNode[],
  allowedDataTypes?: DataType[],
): CascaderOption[] {
  return nodes.map((node) => ({
    value: node.id,
    label: node.label,
    dataType: node.outputType,
    children: buildPropertyOptions(node, allowedDataTypes),
  }))
}

export function useUpstreamNodes(
  lf: Ref<any>,
  nodeId: Ref<string | undefined> | string,
) {
  const flowStore = useFlowStore()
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
          const label =
            typeof node.text === 'string'
              ? node.text
              : node.text?.value || node.type
          const properties = node.properties || {}
          const nodeType = node.type
          const isStartNode = nodeType === 'start-node'

          let outputType = properties.outputDataType || DataType.ANY
          let outputProperties =
            properties.outputProperties ||
            properties.outputDataConfig?.properties

          if (isStartNode) {
            const inputVars = properties.inputVariables || []
            if (inputVars.length > 0) {
              outputType = DataType.OBJECT
              outputProperties =
                convertInputVariablesToOutputProperties(inputVars)
            }
          }

          if (LOGIC_NODE_TYPES.includes(nodeType)) {
            findUpstreamNodes(sourceId, distance + 1)
            continue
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
    [lf, nodeIdValue, () => flowStore.graphData],
    () => {
      refreshUpstreamNodes()
    },
    { immediate: true, deep: true },
  )

  return {
    upstreamNodes,
    refreshUpstreamNodes,
    getAllUpstreamNodes,
    buildCascaderOptions: () => buildCascaderOptions(upstreamNodes.value),
  }
}
