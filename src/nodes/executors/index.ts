import type {
  NodeExecutionContext,
  NodeExecutionResult,
  NodeExecutor,
} from '@/types/executor'
import { nodeRegistry } from './registry'
import { nodeExecutorList } from './nodes'
import { getNodeText } from './utils'

for (const { type, executor, description } of nodeExecutorList) {
  nodeRegistry.register({ type, executor, description })
}

export const executeNode = async (
  context: NodeExecutionContext,
): Promise<NodeExecutionResult> => {
  const executor = nodeRegistry.getExecutor(context.nodeType)

  if (!executor) {
    console.warn(`未知节点类型: ${context.nodeType}`)
    return { success: true, outputData: context.inputData }
  }

  try {
    return await executor(context)
  } catch (error) {
    const errorMessage = `节点执行失败: ${error instanceof Error ? error.message : String(error)}`
    return {
      success: false,
      outputData: context.inputData,
      error: errorMessage,
    }
  }
}

export { nodeRegistry }
export * from './nodes'
export * from './utils'
export * from '@/types/executor'
