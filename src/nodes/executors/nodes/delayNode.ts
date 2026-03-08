import type { NodeExecutionContext, NodeExecutionResult, NodeExecutor } from '@/types/executor'
import { getLogStore, getNodeText, createResult } from '@/nodes/executors/utils'
import { filterNodeIdFromInputData } from '@/utils/logFilterUtils'
import { toDate, toMillis } from '@/utils/dateUtils'

export const executeDelayNode: NodeExecutor = async context => {
  const logs: NodeExecutionResult['logs'] = []
  const logStore = getLogStore()
  const { delay, timeout, units = 'milliseconds' } = context.properties
  const delayValue = delay ?? timeout ?? 1000
  const startTime = toDate()

  let delayMs: number
  let unitLabel: string

  switch (units) {
    case 'seconds':
      delayMs = delayValue * 1000
      unitLabel = '秒'
      break
    case 'minutes':
      delayMs = delayValue * 60000
      unitLabel = '分钟'
      break
    case 'milliseconds':
    default:
      delayMs = delayValue
      unitLabel = '毫秒'
  }

  await new Promise(resolve => setTimeout(resolve, delayMs))

  const duration = toMillis() - toMillis(startTime)
  const nodeText = getNodeText(context)
  const inputType = typeof context.inputData
  const outputType = typeof context.inputData
  const filteredInputData = filterNodeIdFromInputData(context.inputData)

  const message = `延迟节点 ${nodeText}: 执行成功 | 延迟时间: ${delayValue}${unitLabel} (${delayMs}ms)`
  const details = {
    nodeId: context.nodeId,
    nodeType: context.nodeType,
    executionStatus: 'completed' as const,
    startTime: startTime.toISOString(),
    duration,
    inputData: filteredInputData,
    outputData: filteredInputData,
    inputType,
    outputType,
    config: {
      delay: delayValue,
      unit: unitLabel,
      actualDelayMs: delayMs
    },
    traceId: context.traceId
  }

  logs.push({ level: 'info', message })
  logStore.execution('INFO', message, details, duration)

  return createResult(true, context.inputData, logs)
}
