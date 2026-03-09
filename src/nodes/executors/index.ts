import type { NodeExecutionContext, NodeExecutionResult, NodeExecutor } from '@/types/executor'
import { nodeRegistry } from './registry'
import { nodeExecutorList } from './nodes'
import { getNodeText, createResult } from './utils'

for (const { type, executor, description } of nodeExecutorList) {
  nodeRegistry.register({ type, executor, description })
}

export const executeNode = async (context: NodeExecutionContext): Promise<NodeExecutionResult> => {
  const executor = nodeRegistry.getExecutor(context.nodeType)

  if (!executor) {
    const logs: NodeExecutionResult['logs'] = []
    const warningMessage = `未知节点类型: ${context.nodeType}`
    logs.push({ level: 'warning', message: warningMessage })

    return createResult(true, context.inputData, logs)
  }

  try {
    return await executor(context)
  } catch (error) {
    const logs: NodeExecutionResult['logs'] = []
    const errorMessage = `节点执行失败: ${error instanceof Error ? error.message : String(error)}`
    const nodeText = getNodeText(context)

    logs.push({ level: 'error', message: errorMessage })

    return createResult(false, context.inputData, logs, errorMessage)
  }
}

export { nodeRegistry }
export * from './nodes'
export * from './utils'
export * from '@/types/executor'
