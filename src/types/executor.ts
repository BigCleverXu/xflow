export interface NodeExecutionContext {
  nodeId: string
  nodeType: string
  nodeText: string
  properties: Record<string, any>
  inputData: any
  traceId?: string
}

export interface NodeExecutionResult {
  success: boolean
  outputData: any
  error?: string
}

export type NodeExecutor = (
  context: NodeExecutionContext,
) => Promise<NodeExecutionResult>

export interface NodeRegistryItem {
  type: string
  executor: NodeExecutor
  description?: string
}

export interface NodeRegistry {
  register(item: NodeRegistryItem): void
  getExecutor(type: string): NodeExecutor | undefined
  getAllTypes(): string[]
}
