import { DataType } from '@/types/model/node'
import { isTypeCompatible } from '@/utils/typeUtils'
import { PROTECTED_NODE_TYPES, getProtectedNodeName } from '@/config/nodeConstants'

export function isProtectedNode(nodeType: string): boolean {
  return PROTECTED_NODE_TYPES.includes(nodeType)
}

export function validateEdgeConnection(sourceNode: any, targetNode: any): { valid: boolean; warning?: string } {
  const sourceType = sourceNode?.properties?.outputDataType || DataType.ANY
  const targetType = targetNode?.properties?.outputDataType || DataType.ANY

  if (!isTypeCompatible(sourceType, targetType)) {
    return {
      valid: true,
      warning: `数据类型不匹配: "${sourceNode.text || sourceNode.type}" 输出 ${sourceType} → "${targetNode.text || targetNode.type}" 期望 ${targetType}`
    }
  }

  return { valid: true }
}

export function getNodeById(lfInstance: any, nodeId: string): any {
  if (!lfInstance) return null
  const graphData = lfInstance.getGraphData() as any
  return graphData.nodes?.find((n: any) => n.id === nodeId)
}

export function filterProtectedNodes(nodes: any[]): { protected: any[]; deletable: any[] } {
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
  return nodes.map(n => getProtectedNodeName(n.type)).join('、')
}

export function createDefaultFlowData(): any {
  return {
    nodes: [
      {
        id: 'start-node-' + Date.now(),
        type: 'start-node',
        x: 150,
        y: 200,
        text: '开始',
        properties: {
          data: '',
          text: '开始'
        }
      },
      {
        id: 'end-node-' + Date.now(),
        type: 'end-node',
        x: 150,
        y: 400,
        text: '结束',
        properties: {
          data: '',
          text: '结束'
        }
      }
    ],
    edges: []
  }
}

export function createClearedFlowData(graphData: any): any {
  const reservedNodes = (graphData.nodes || []).filter((node: any) => {
    return node.type === 'start-node' || node.type === 'end-node'
  })

  return {
    nodes: reservedNodes,
    edges: []
  }
}
