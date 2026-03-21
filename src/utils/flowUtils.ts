import { DataType } from '@/types/model/node'
import { isTypeCompatible } from '@/utils/typeUtils'
import {
  PROTECTED_NODE_TYPES,
  getProtectedNodeName,
} from '@/config/nodeConstants'
import { NODE_LAYOUT } from '@/config/ui'
import { generateNodeId } from './idUtils'

export function isProtectedNode(nodeType: string): boolean {
  return PROTECTED_NODE_TYPES.includes(nodeType)
}

function getNodeAnchorType(anchorId: string): 'input' | 'output' | null {
  if (!anchorId) return null
  if (anchorId.includes('_input')) return 'input'
  if (anchorId.includes('_output')) return 'output'
  return null
}

export function isStartNode(nodeType: string): boolean {
  return nodeType === 'start-node' || nodeType === 'StartNode'
}

export function isEndNode(nodeType: string): boolean {
  return nodeType === 'end-node' || nodeType === 'EndNode'
}

function validateAnchorType(
  sourceAnchorId: string | undefined,
  targetAnchorId: string | undefined,
  sourceNodeType: string,
  targetNodeType: string,
): { valid: boolean; error?: string } {
  const sourceAnchorType = getNodeAnchorType(sourceAnchorId || '')
  const targetAnchorType = getNodeAnchorType(targetAnchorId || '')

  if (isStartNode(sourceNodeType)) {
    if (isStartNode(targetNodeType)) {
      return {
        valid: false,
        error: '开始节点不能连接到开始节点',
      }
    }
    if (targetAnchorType === 'output') {
      return {
        valid: false,
        error: '连接方向错误：入站锚点不能连接到出站锚点',
      }
    }
    return { valid: true }
  }

  if (isEndNode(targetNodeType)) {
    if (isEndNode(sourceNodeType)) {
      return {
        valid: false,
        error: '结束节点不能连接到结束节点',
      }
    }
    if (sourceAnchorType === 'input') {
      return {
        valid: false,
        error: '连接方向错误：入站锚点不能连接到出站锚点',
      }
    }
    return { valid: true }
  }

  if (isEndNode(sourceNodeType)) {
    return {
      valid: false,
      error: '结束节点不能创建出站连接',
    }
  }

  if (isStartNode(targetNodeType)) {
    return {
      valid: false,
      error: '开始节点不能接受入站连接',
    }
  }

  if (!sourceAnchorType || !targetAnchorType) {
    return { valid: true }
  }

  if (sourceAnchorType === 'output' && targetAnchorType === 'input') {
    return { valid: true }
  }

  if (sourceAnchorType === 'output' && targetAnchorType === 'output') {
    return {
      valid: false,
      error: '连接方向错误：出站锚点不能连接到出站锚点',
    }
  }

  if (sourceAnchorType === 'input' && targetAnchorType === 'input') {
    return {
      valid: false,
      error: '连接方向错误：入站锚点不能连接到入站锚点',
    }
  }

  if (sourceAnchorType === 'input' && targetAnchorType === 'output') {
    return {
      valid: false,
      error: '连接方向错误：入站锚点不能连接到出站锚点',
    }
  }

  return { valid: true }
}

export function validateEdgeConnection(
  sourceNode: any,
  targetNode: any,
  sourceAnchorId?: string,
  targetAnchorId?: string,
): { valid: boolean; error?: string; warning?: string } {
  const sourceNodeType = sourceNode?.type
  const targetNodeType = targetNode?.type

  const anchorValidation = validateAnchorType(
    sourceAnchorId,
    targetAnchorId,
    sourceNodeType,
    targetNodeType,
  )

  if (!anchorValidation.valid) {
    return {
      valid: false,
      error: anchorValidation.error,
    }
  }

  const sourceType = sourceNode?.properties?.outputDataType || DataType.ANY
  const targetType = targetNode?.properties?.outputDataType || DataType.ANY

  if (!isTypeCompatible(sourceType, targetType)) {
    return {
      valid: true,
      warning: `数据类型不匹配: "${sourceNode.text || sourceNode.type}" 输出 ${sourceType} → "${targetNode.text || targetNode.type}" 期望 ${targetType}`,
    }
  }

  return { valid: true }
}

export function getNodeById(lfInstance: any, nodeId: string): any {
  if (!lfInstance) return null
  const graphData = lfInstance.getGraphData() as any
  return graphData.nodes?.find((n: any) => n.id === nodeId)
}

export function filterProtectedNodes(nodes: any[]): {
  protected: any[]
  deletable: any[]
} {
  const protectedNodes: any[] = []
  const deletableNodes: any[] = []

  for (const node of nodes) {
    if (isProtectedNode(node.type)) {
      protectedNodes.push(node)
    } else {
      deletableNodes.push(node)
    }
  }

  return { protected: protectedNodes, deletable: deletableNodes }
}

export function getProtectedNodeNames(nodes: any[]): string {
  return nodes.map((n) => getProtectedNodeName(n.type)).join('、')
}

export function calculateNodeSpacing(containerWidth: number): number {
  const { HORIZONTAL_SPACING_MIN, HORIZONTAL_SPACING_MAX, SPACING_RATIO } =
    NODE_LAYOUT
  const calculated = containerWidth * SPACING_RATIO
  return Math.max(
    HORIZONTAL_SPACING_MIN,
    Math.min(HORIZONTAL_SPACING_MAX, calculated),
  )
}

export function createDefaultFlowData(options?: {
  containerWidth?: number
  containerHeight?: number
}): any {
  const containerWidth = options?.containerWidth || 800
  const containerHeight = options?.containerHeight || 600

  const centerX = containerWidth / 2
  const centerY = containerHeight / 2
  const spacing = calculateNodeSpacing(containerWidth)
  const halfSpacing = spacing / 2

  return {
    nodes: [
      {
        id: generateNodeId('start-node'),
        type: 'start-node',
        x: centerX - halfSpacing,
        y: centerY + NODE_LAYOUT.VERTICAL_OFFSET,
        text: '开始',
        properties: {
          data: '',
          text: '开始',
        },
      },
      {
        id: generateNodeId('end-node'),
        type: 'end-node',
        x: centerX + halfSpacing,
        y: centerY + NODE_LAYOUT.VERTICAL_OFFSET,
        text: '结束',
        properties: {
          data: '',
          text: '结束',
        },
      },
    ],
    edges: [],
  }
}

export function createClearedFlowData(graphData: any): any {
  const reservedNodes = (graphData.nodes || [])
    .filter((node: any) => {
      return node.type === 'start-node' || node.type === 'end-node'
    })
    .map((node: any) => {
      const resetNode = { ...node }

      if (node.type === 'start-node') {
        resetNode.properties = {
          ...(node.properties || {}),
          inputVariables: [],
          data: '',
        }
      } else if (node.type === 'end-node') {
        resetNode.properties = {
          ...(node.properties || {}),
          outputVariables: [],
        }
      }

      return resetNode
    })

  return {
    nodes: reservedNodes,
    edges: [],
  }
}

export function isEmptyFlowData(data: any): boolean {
  if (!data) return true
  if (!data.nodes || !Array.isArray(data.nodes)) return true
  return data.nodes.length === 0
}
