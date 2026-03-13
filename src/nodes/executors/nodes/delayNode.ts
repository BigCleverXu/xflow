import type { NodeExecutionContext, NodeExecutor } from '@/types/executor'
import { getNodeText } from '@/nodes/executors/utils'

export const executeDelayNode: NodeExecutor = async (context) => {
  const { timeout, units = 'milliseconds' } = context.properties
  const delayValue = timeout ?? 1000

  let delayMs: number

  switch (units) {
    case 'seconds':
      delayMs = delayValue * 1000
      break
    case 'minutes':
      delayMs = delayValue * 60000
      break
    case 'milliseconds':
    default:
      delayMs = delayValue
  }

  await new Promise((resolve) => setTimeout(resolve, delayMs))

  return { success: true, outputData: context.inputData }
}
