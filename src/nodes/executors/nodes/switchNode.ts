import type { NodeExecutionContext, NodeExecutor } from '@/types/executor'
import { SwitchRuleItem, isSwitchRule, isSwitchConditionGroup } from '@/types/model/node'
import { getExecutionStore, getFlowStore, getNodeText } from '@/nodes/executors/utils'
import { evaluateSwitchRule, evaluateConditionGroup } from '@/nodes/executors/utils/evaluation'

export const executeSwitchNode: NodeExecutor = async context => {
  const executionStore = getExecutionStore()
  const { switchRules = [], switchRulesLogic = 'OR' } = context.properties

  if (!switchRules || switchRules.length === 0) {
    return {
      success: true,
      outputData: {
        matchedIndex: -1,
        matchedLabel: '默认',
        payload: context.inputData
      }
    }
  }

  const ruleResults: Array<{ index: number; result: boolean; label: string }> = []

  for (let i = 0; i < switchRules.length; i++) {
    const ruleItem = switchRules[i] as SwitchRuleItem

    if (isSwitchRule(ruleItem)) {
      const evalResult = evaluateSwitchRule(ruleItem, executionStore, context.inputData)
      ruleResults.push({ index: i, result: evalResult.result, label: ruleItem.label })
    } else if (isSwitchConditionGroup(ruleItem)) {
      const groupResult = evaluateConditionGroup(ruleItem, executionStore, context.inputData)
      const groupLabel = ruleItem.label || ruleItem.id
      ruleResults.push({ index: i, result: groupResult.result, label: groupLabel })
    }
  }

  let matchedIndex: number = -1
  let matchedLabel: string = '默认'

  if (switchRulesLogic === 'AND') {
    const allMatched = ruleResults.every(r => r.result)
    if (allMatched && ruleResults.length > 0) {
      matchedIndex = ruleResults[0].index
      matchedLabel = ruleResults[0].label
    }
  } else {
    const firstMatched = ruleResults.find(r => r.result)
    if (firstMatched) {
      matchedIndex = firstMatched.index
      matchedLabel = firstMatched.label
    }
  }

  const outputData = {
    matchedIndex,
    matchedLabel,
    matchedPath: matchedLabel || '默认',
    payload: context.inputData
  }

  return { success: true, outputData }
}
