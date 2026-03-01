import type { NodeExecutionContext, NodeExecutionResult, NodeExecutor } from '@/types/executor'
import { nodeRegistry } from './registry'
import { nodeExecutorList } from './nodes'
import { getLogStore, getNodeText, createResult } from './utils'

for (const { type, executor, description } of nodeExecutorList) {
  nodeRegistry.register({ type, executor, description })
}

export const executeNode = async (context: NodeExecutionContext): Promise<NodeExecutionResult> => {
  const executor = nodeRegistry.getExecutor(context.nodeType)

  if (!executor) {
    const logs: NodeExecutionResult['logs'] = []
    const logStore = getLogStore()
    const warningMessage = `未知节点类型: ${context.nodeType}`
    logs.push({ level: 'warning', message: warningMessage })
    logStore.execution('WARNING', warningMessage, { nodeId: context.nodeId, nodeType: context.nodeType, traceId: context.traceId })

    return createResult(true, context.inputData, logs)
  }

  try {
    return await executor(context)
  } catch (error) {
    const logs: NodeExecutionResult['logs'] = []
    const logStore = getLogStore()
    const errorMessage = `节点执行失败: ${error instanceof Error ? error.message : String(error)}`
    const nodeText = getNodeText(context)

    const details = {
      nodeId: context.nodeId,
      nodeType: context.nodeType,
      nodeText,
      inputData: context.inputData,
      error: error instanceof Error ? error.message : error,
      stack: error instanceof Error ? error.stack : undefined,
      traceId: context.traceId
    }

    logs.push({ level: 'error', message: errorMessage })
    logStore.execution('ERROR', `节点 ${nodeText} 执行异常: ${errorMessage}`, details)

    return createResult(false, context.inputData, logs, errorMessage)
  }
}

export { nodeRegistry }
export * from './nodes'
export * from './utils'
export * from '@/types/executor'
