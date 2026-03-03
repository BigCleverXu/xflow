export interface FlowNode {
  id: string
  type: string
  x: number
  y: number
  text?: string | { value: string }
  properties?: Record<string, any>
}

export interface FlowEdge {
  id: string
  sourceNodeId: string
  targetNodeId: string
  text?: string
}

export interface GraphData {
  nodes: FlowNode[]
  edges: FlowEdge[]
}
