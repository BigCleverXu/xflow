import type { NodeExecutionContext, NodeExecutionResult, NodeExecutor } from '@/types/executor'
import { SwitchRuleItem, isSwitchRule, isSwitchConditionGroup } from '@/types/model/node'
import { getLogStore, getExecutionStore, getFlowStore, getNodeText, createResult } from '@/nodes/executors/utils'
import { formatSwitchRulesToChinese } from '@/nodes/executors/ruleFormatters'
import { evaluateSwitchRule, evaluateConditionGroup, getSwitchRuleInputData } from '@/nodes/executors/utils/evaluation'
import { filterNodeIdFromInputData } from '@/utils/logFilterUtils'
import { toDate, toMillis } from '@/utils/dateUtils'

export const executeSwitchNode: NodeExecutor = async context => {
  const logs: NodeExecutionResult['logs'] = []
  const logStore = getLogStore()
  const executionStore = getExecutionStore()
  const { switchRules = [], switchRulesLogic = 'OR' } = context.properties
  const startTime = toDate()

  if (!switchRules || switchRules.length === 0) {
    const duration = toMillis() - toMillis(startTime)
    const nodeText = getNodeText(context)
    const message = `开关节点 ${nodeText}: 无规则配置`
    logs.push({ level: 'warning', message })
    logStore.execution('WARNING', message, { nodeId: context.nodeId, nodeType: context.nodeType, traceId: context.traceId }, duration)

    return createResult(
      true,
      {
        matchedIndex: -1,
        matchedLabel: '默认',
        payload: context.inputData
      },
      logs
    )
  }

  const allErrors: string[] = []
  const ruleResults: Array<{ index: number; result: boolean; label: string }> = []

  for (let i = 0; i < switchRules.length; i++) {
    const ruleItem = switchRules[i] as SwitchRuleItem

    if (isSwitchRule(ruleItem)) {
      const evalResult = evaluateSwitchRule(ruleItem, executionStore, context.inputData)
      if (evalResult.error) {
        allErrors.push(evalResult.error)
        logs.push({ level: 'warning', message: `规则 ${i + 1} (${ruleItem.label}): ${evalResult.error}` })
      }
      ruleResults.push({ index: i, result: evalResult.result, label: ruleItem.label })
      logs.push({ level: 'debug', message: `规则 ${i + 1} (${ruleItem.label}): ${evalResult.result ? '匹配' : '未匹配'}` })
    } else if (isSwitchConditionGroup(ruleItem)) {
      const groupResult = evaluateConditionGroup(ruleItem, executionStore, context.inputData)
      allErrors.push(...groupResult.errors)
      groupResult.errors.forEach(err => {
        logs.push({ level: 'warning', message: `条件组 ${i + 1}: ${err}` })
      })
      const groupLabel = ruleItem.label || ruleItem.id
      ruleResults.push({ index: i, result: groupResult.result, label: groupLabel })
      logs.push({ level: 'debug', message: `条件组 ${i + 1}: ${groupResult.result ? '匹配' : '未匹配'}` })
    }
  }

  let matchedIndex: number = -1
  let matchedLabel: string = '默认'

  if (switchRulesLogic === 'AND') {
    const allMatched = ruleResults.every(r => r.result)
    if (allMatched && ruleResults.length > 0) {
      matchedIndex = ruleResults[0].index
      matchedLabel = ruleResults[0].label
      logs.push({ level: 'debug', message: `AND 逻辑: 所有规则都匹配，输出到第一个规则端口` })
    } else {
      logs.push({ level: 'debug', message: `AND 逻辑: 不是所有规则都匹配，使用默认输出` })
    }
  } else {
    const firstMatched = ruleResults.find(r => r.result)
    if (firstMatched) {
      matchedIndex = firstMatched.index
      matchedLabel = firstMatched.label
      logs.push({ level: 'debug', message: `OR 逻辑: 找到匹配规则，输出到对应端口` })
    } else {
      logs.push({ level: 'debug', message: `OR 逻辑: 无匹配规则，使用默认输出` })
    }
  }

  const duration = toMillis() - toMillis(startTime)
  const nodeText = getNodeText(context)
  const inputType = typeof context.inputData

  const outputData = {
    matchedIndex,
    matchedLabel,
    matchedPath: matchedLabel || '默认',
    payload: context.inputData
  }

  const rawRuleInputData = switchRules && Array.isArray(switchRules) && switchRules.length > 0 ? getSwitchRuleInputData(switchRules as SwitchRuleItem[], executionStore) : context.inputData
  const ruleInputData = filterNodeIdFromInputData(rawRuleInputData)

  const flowStore = getFlowStore()
  const getNodeLabel = (nodeId: string): string => {
    const node = flowStore.getNodeById(nodeId)
    if (node) {
      const nodeText = node.text
      const text = typeof nodeText === 'string' ? nodeText : nodeText?.value || ''
      return text || nodeId
    }
    return nodeId
  }

  const chineseRuleDescriptions = switchRules && Array.isArray(switchRules) && switchRules.length > 0 ? formatSwitchRulesToChinese(switchRules as SwitchRuleItem[], getNodeLabel) : []

  const matchedPathDisplay = matchedLabel ? `[${matchedLabel}]` : '无'
  const message = `开关节点 ${nodeText}: 执行成功 | 逻辑: ${switchRulesLogic} | 匹配: ${matchedPathDisplay}`
  const details = {
    nodeId: context.nodeId,
    nodeType: context.nodeType,
    executionStatus: 'completed' as const,
    startTime: startTime.toISOString(),
    duration,
    inputData: ruleInputData,
    outputData,
    inputType,
    outputType: 'object',
    config: {
      rulesCount: switchRules.length,
      switchRulesLogic
    },
    matchedIndex,
    matchedLabel,
    conditionRuleDescriptions: chineseRuleDescriptions,
    errors: allErrors.length > 0 ? allErrors : undefined,
    traceId: context.traceId
  }

  logs.push({ level: 'info', message })
  logStore.execution('INFO', message, details, duration)

  return createResult(true, outputData, logs)
}
