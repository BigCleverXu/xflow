export interface LogicFlowInstance {
  getGraphData(): any
  getEdgeModelById(id: string): any
  openEdgeAnimation(id: string): void
  closeEdgeAnimation(id: string): void
  setProperties(id: string, properties: Record<string, any>): void
  updateText(id: string, text: string): void
  clearSelectElements(): void
  setEdgeStyle(id: string, style: Record<string, any>): void
}
