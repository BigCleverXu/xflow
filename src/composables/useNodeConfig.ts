import { ref, computed, watch, type Ref } from 'vue'
import { toast } from 'vue-sonner'
import { getNodeConfigSchema } from '@/config/nodeConfigSchemas'
import {
  DataType,
  type InputVariable,
  type OutputProperty,
  type ConditionRule,
  type SwitchRuleItem,
} from '@/types/model/node'
import { getNodeText } from '@/utils/nodeUtils'
import type { PreviousNode } from '@/types/composables/node'
import { toMillis } from '@/utils/dateUtils'
import {
  findAllDuplicates,
  findEmptyNames,
  hasDuplicateKeys,
  hasEmptyKeys,
} from '@/utils/validationUtils'

export type { PreviousNode }

interface UseNodeConfigOptions {
  node: Ref<any>
  lf: Ref<any>
}

function parseHeadersToJson(headersStr: string): { key: string }[] {
  if (!headersStr || headersStr.trim() === '' || headersStr === '{}') {
    return []
  }
  try {
    const parsed = JSON.parse(headersStr)
    if (typeof parsed !== 'object' || parsed === null) {
      return []
    }
    return Object.keys(parsed).map((key) => ({ key }))
  } catch {
    return []
  }
}

export function useNodeConfig(options: UseNodeConfigOptions) {
  const { node, lf } = options

  const isLoading = ref(false)
  const nodeName = ref<string>('')
  const outputDataType = ref<DataType>(DataType.ANY)
  const selectedInputSource = ref<string>('')
  const inputVariables = ref<InputVariable[]>([])
  const outputVariables = ref<InputVariable[]>([])
  const outputProperties = ref<OutputProperty[]>([])
  const nodeInputVariables = ref<InputVariable[]>([])
  const conditionRules = ref<ConditionRule[]>([])
  const switchRules = ref<SwitchRuleItem[]>([])
  const previousNodes = ref<PreviousNode[]>([])
  const nodeProperties = ref<Record<string, any>>({})

  const configSchema = ref(getNodeConfigSchema(node.value?.type || ''))

  const isStartNode = computed(() => node.value?.type === 'start-node')
  const isEndNode = computed(() => node.value?.type === 'end-node')
  const isConditionNode = computed(() => node.value?.type === 'condition-node')
  const isSwitchNode = computed(() => node.value?.type === 'switch-node')
  const isDelayNode = computed(() => node.value?.type === 'delay-node')
  const isHttpRequestNode = computed(() => node.value?.type === 'http-node')
  const isSerializeNode = computed(() => node.value?.type === 'serialize-node')
  const isDeserializeNode = computed(
    () => node.value?.type === 'deserialize-node',
  )
  const hasInputAnchor = computed(() => !isStartNode.value)
  const hasOutputAnchor = computed(() => !isEndNode.value && !isStartNode.value)
  const isOutputObject = computed(
    () => outputDataType.value === DataType.OBJECT,
  )

  const selectedSourceNode = computed(() => {
    return previousNodes.value.find((n) => n.id === selectedInputSource.value)
  })

  const getPreviousNodes = (): PreviousNode[] => {
    if (!lf.value || !node.value) return []

    const graphData = lf.value.getGraphData() as any
    const edges = graphData.edges || []
    const nodes = graphData.nodes || []

    const previousNodeIds = edges
      .filter((edge: any) => edge.targetNodeId === node.value.id)
      .map((edge: any) => edge.sourceNodeId)

    return nodes
      .filter((n: any) => previousNodeIds.includes(n.id))
      .map((n: any) => ({
        id: n.id,
        text: typeof n.text === 'string' ? n.text : n.text?.value || n.type,
        type: n.type,
        outputDataType: n.properties?.outputDataType || DataType.ANY,
        outputProperties: n.properties?.outputProperties || [],
      }))
  }

  const initializeFromNode = () => {
    if (node.value) {
      configSchema.value = getNodeConfigSchema(node.value.type)
      nodeProperties.value = { ...(node.value.properties || {}) }
      outputDataType.value =
        node.value.properties?.outputDataType || DataType.ANY
      selectedInputSource.value = node.value.properties?.inputSource || ''
      previousNodes.value = getPreviousNodes()
      nodeName.value = getNodeText(node.value)
      inputVariables.value = node.value.properties?.inputVariables || []
      outputVariables.value = node.value.properties?.outputVariables || []
      outputProperties.value = node.value.properties?.outputProperties || []
      nodeInputVariables.value = node.value.properties?.nodeInputVariables || []
      conditionRules.value = node.value.properties?.conditionRules || []
      switchRules.value = node.value.properties?.switchRules || []
    }
  }

  const saveConfig = async (
    validateFn: () => boolean,
    onSuccess?: (updatedNode: any) => void,
  ) => {
    if (!validateFn()) {
      return
    }

    try {
      isLoading.value = true

      if (lf.value && node.value) {
        const nodeModel = lf.value.getNodeModelById(node.value.id)
        const currentHeight = nodeModel?.height || node.value.height
        const hasCompletedFirstRender =
          nodeModel?._hasCompletedFirstRender ?? true

        const updatedProperties = {
          ...nodeProperties.value,
          outputDataType: outputDataType.value,
          inputSource: selectedInputSource.value,
          inputVariables: inputVariables.value,
          outputVariables: outputVariables.value,
          outputProperties:
            nodeProperties.value.outputProperties || outputProperties.value,
          nodeInputVariables: nodeInputVariables.value,
          conditionRules: conditionRules.value,
          switchRules: switchRules.value,
          height: currentHeight,
          _hasCompletedFirstRender: hasCompletedFirstRender,
        }

        const updatedNode = {
          ...node.value,
          text: {
            ...node.value.text,
            value: nodeName.value.trim(),
          },
          properties: updatedProperties,
        }

        await new Promise((resolve) => setTimeout(resolve, 300))

        if (isSwitchNode.value) {
          const oldAnchors = getSwitchNodeAnchors()
          lf.value.updateText(node.value.id, nodeName.value.trim())
          lf.value.setProperties(node.value.id, {
            ...updatedProperties,
            _forceUpdate: toMillis(),
          })
          handleSwitchNodeAnchorChanges(oldAnchors)
        } else {
          lf.value.updateText(node.value.id, nodeName.value.trim())
          lf.value.setProperties(node.value.id, {
            ...updatedProperties,
            _forceUpdate: toMillis(),
          })
        }

        onSuccess?.(updatedNode)
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : String(error)
      toast.error('保存配置失败', {
        description: errorMessage,
        duration: 3000,
      })
    } finally {
      isLoading.value = false
    }
  }

  const getSwitchNodeAnchors = (): string[] => {
    if (!lf.value || !node.value) return []
    const nodeModel = lf.value.getNodeModelById(node.value.id)
    if (!nodeModel) return []
    const anchors = nodeModel.anchors || []
    return anchors.map((anchor: any) => anchor.id)
  }

  const handleSwitchNodeAnchorChanges = (oldAnchors: string[]) => {
    if (!lf.value || !node.value) return

    const nodeModel = lf.value.getNodeModelById(node.value.id)
    if (!nodeModel) return

    const newAnchors = (nodeModel.anchors || []).map((anchor: any) => anchor.id)
    const removedAnchors = oldAnchors.filter(
      (id: string) => !newAnchors.includes(id),
    )

    if (removedAnchors.length > 0) {
      const outgoingEdges = lf.value.getNodeOutgoingEdge(node.value.id) || []
      for (const edge of outgoingEdges) {
        if (
          edge.sourceAnchorId &&
          removedAnchors.includes(edge.sourceAnchorId)
        ) {
          lf.value.deleteEdge(edge.id)
        }
      }
    }

    requestAnimationFrame(() => {
      if (!lf.value || !node.value) return

      const graphData = lf.value.getGraphData() as any
      const allEdges = graphData.edges || []
      const nodeId = node.value.id
      const currentModel = lf.value.getNodeModelById(nodeId)
      if (!currentModel) return

      const currentAnchors = currentModel.anchors || []

      for (const edge of allEdges) {
        if (edge.sourceNodeId === nodeId) {
          const anchorId = edge.sourceAnchorId
          const newAnchor = currentAnchors.find((a: any) => a.id === anchorId)
          if (newAnchor) {
            const edgeModel = lf.value.getEdgeModelById(edge.id)
            if (edgeModel) {
              edgeModel.updateStartPoint({ x: newAnchor.x, y: newAnchor.y })
            }
          }
        }
        if (edge.targetNodeId === nodeId) {
          const anchorId = edge.targetAnchorId
          const newAnchor = currentAnchors.find((a: any) => a.id === anchorId)
          if (newAnchor) {
            const edgeModel = lf.value.getEdgeModelById(edge.id)
            if (edgeModel) {
              edgeModel.updateEndPoint({ x: newAnchor.x, y: newAnchor.y })
            }
          }
        }
      }
    })
  }

  const hasDuplicateInputVariables = computed(() => {
    return findAllDuplicates(inputVariables.value).length > 0
  })

  const hasDuplicateOutputVariables = computed(() => {
    return findAllDuplicates(outputVariables.value).length > 0
  })

  const hasDuplicateHeaders = computed(() => {
    const headersStr = nodeProperties.value.headers
    const headers = parseHeadersToJson(headersStr)
    return hasDuplicateKeys(headers)
  })

  const hasDuplicateHeaderParams = computed(() => {
    const params = nodeProperties.value.headerParams || []
    return hasDuplicateKeys(params)
  })

  const hasDuplicateBodyParams = computed(() => {
    const params = nodeProperties.value.bodyParams || []
    return hasDuplicateKeys(params)
  })

  const hasEmptyInputVariableNames = computed(() => {
    return findEmptyNames(inputVariables.value).length > 0
  })

  const hasEmptyOutputVariableNames = computed(() => {
    return findEmptyNames(outputVariables.value).length > 0
  })

  const hasEmptyAuthParamKeys = computed(() => {
    const params = nodeProperties.value.authParams || []
    return hasEmptyKeys(params)
  })

  const hasEmptyHeaderParamKeys = computed(() => {
    const params = nodeProperties.value.headerParams || []
    return hasEmptyKeys(params)
  })

  const hasEmptyBodyParamKeys = computed(() => {
    const params = nodeProperties.value.bodyParams || []
    return hasEmptyKeys(params)
  })

  const hasEmptyVariableNames = computed(() => {
    return hasEmptyInputVariableNames.value || hasEmptyOutputVariableNames.value
  })

  const hasEmptyHttpParamKeys = computed(() => {
    return (
      hasEmptyAuthParamKeys.value ||
      hasEmptyHeaderParamKeys.value ||
      hasEmptyBodyParamKeys.value
    )
  })

  watch(node, initializeFromNode, { deep: true, immediate: true })

  return {
    isLoading,
    nodeName,
    outputDataType,
    selectedInputSource,
    inputVariables,
    outputVariables,
    outputProperties,
    nodeInputVariables,
    conditionRules,
    switchRules,
    previousNodes,
    nodeProperties,
    configSchema,
    selectedSourceNode,
    isStartNode,
    isEndNode,
    isConditionNode,
    isSwitchNode,
    isDelayNode,
    isHttpRequestNode,
    isSerializeNode,
    isDeserializeNode,
    hasInputAnchor,
    hasOutputAnchor,
    isOutputObject,
    initializeFromNode,
    saveConfig,
    getPreviousNodes,
    hasDuplicateInputVariables,
    hasDuplicateOutputVariables,
    hasDuplicateHeaders,
    hasDuplicateHeaderParams,
    hasDuplicateBodyParams,
    hasEmptyInputVariableNames,
    hasEmptyOutputVariableNames,
    hasEmptyAuthParamKeys,
    hasEmptyHeaderParamKeys,
    hasEmptyBodyParamKeys,
    hasEmptyVariableNames,
    hasEmptyHttpParamKeys,
  }
}
