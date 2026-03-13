import type { NodeExecutionContext, NodeExecutor } from '@/types/executor'
import { LogicRelation, ConditionRule } from '@/types/model/node'
import {
  getExecutionStore,
  getFlowStore,
  getNodeText,
} from '@/nodes/executors/utils'
import { evaluateConditionRule } from '@/nodes/executors/utils/evaluation'

export const executeConditionNode: NodeExecutor = async (context) => {
  const executionStore = getExecutionStore()
  const {
    condition = 'msg.payload',
    conditionRules,
    trueOutput,
    falseOutput,
  } = context.properties

  let result: boolean
  let errorMessage: string | undefined
  let conditionText = condition

  try {
    if (
      conditionRules &&
      Array.isArray(conditionRules) &&
      conditionRules.length > 0
    ) {
      let accumulatedResult: boolean | null = null

      for (let i = 0; i < conditionRules.length; i++) {
        const rule = conditionRules[i] as ConditionRule
        const evalResult = evaluateConditionRule(
          rule,
          executionStore,
          context.inputData,
        )

        const ruleResult = evalResult.result
        const logicRelation = rule.logicRelation

        if (i === 0 || accumulatedResult === null) {
          accumulatedResult = ruleResult
        } else {
          if (logicRelation === 'OR') {
            accumulatedResult = accumulatedResult || ruleResult
          } else {
            accumulatedResult = accumulatedResult && ruleResult
          }
        }
      }

      result = accumulatedResult ?? false
      conditionText = `${conditionRules.length} 条规则`
    } else {
      const msg = {
        payload: context.inputData,
      }
      const evalCondition = condition.replace(/msg\.payload/g, 'msg.payload')
      const func = new Function('msg', `return ${evalCondition}`)
      result = Boolean(func(msg))
    }
  } catch (error) {
    errorMessage = String(error instanceof Error ? error.message : error)
    return {
      success: false,
      outputData: context.inputData,
      error: errorMessage,
    }
  }

  return {
    success: true,
    outputData: {
      condition: conditionText,
      result,
      outputPort: result ? 'true' : 'false',
      payload: context.inputData,
    },
  }
}
