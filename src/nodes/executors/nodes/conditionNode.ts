import type { NodeExecutionContext, NodeExecutionResult, NodeExecutor } from '@/types/executor'
import { LogicRelation, ConditionRule } from '@/types/model/node'
import { getLogStore, getExecutionStore, getFlowStore, getNodeText, createResult } from '@/nodes/executors/utils'
import { formatConditionRulesToChinese } from '@/nodes/executors/ruleFormatters'
import { evaluateConditionRule, getConditionRuleInputData } from '@/nodes/executors/utils/evaluation'
import { filterNodeIdFromInputData } from '@/utils/logFilterUtils'
import { toDate, toMillis } from '@/utils/dateUtils'

export const executeConditionNode: NodeExecutor = async context => {
  const logs: NodeExecutionResult['logs'] = []
  const logStore = getLogStore()
  const executionStore = getExecutionStore()
  const { condition = 'msg.payload', conditionRules, trueOutput, falseOutput } = context.properties
  const startTime = toDate()

  let result: boolean
  let executionStatus: 'completed' | 'error' = 'completed'
  let errorMessage: string | undefined
  let conditionDescription: string = condition

  try {
    if (conditionRules && Array.isArray(conditionRules) && conditionRules.length > 0) {
      conditionDescription = `${conditionRules.length} 条规则`

      const ruleResults: Array<{
        ruleIndex: number
        ruleId: string
        logicRelation?: LogicRelation
        ruleResult: boolean
        accumulatedResult: boolean
        error?: string
      }> = []

      let accumulatedResult: boolean | null = null

      for (let i = 0; i < conditionRules.length; i++) {
        const rule = conditionRules[i] as ConditionRule
        const evalResult = evaluateConditionRule(rule, executionStore, context.inputData)

        if (evalResult.error) {
          logs.push({ level: 'warning', message: evalResult.error })
        }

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

        ruleResults.push({
          ruleIndex: i + 1,
          ruleId: rule.id,
          logicRelation: logicRelation,
          ruleResult: ruleResult,
          accumulatedResult: accumulatedResult
        })
      }

      result = accumulatedResult ?? false

      const evaluationSteps = ruleResults
        .map(r => {
          const logicPrefix = r.ruleIndex === 1 ? '' : `${r.logicRelation || 'AND'} `
          return `[规则${r.ruleIndex}: ${logicPrefix}结果=${r.ruleResult}, 累积=${r.accumulatedResult}]`
        })
        .join(' ')

      logs.push({
        level: 'debug',
        message: `条件规则左结合评估: ${evaluationSteps} => 最终结果=${result}`
      })

      const detailedSteps = ruleResults.map(r => ({
        规则序号: r.ruleIndex,
        逻辑关系: r.ruleIndex === 1 ? '起始' : r.logicRelation || 'AND',
        规则结果: r.ruleResult,
        累积结果: r.accumulatedResult
      }))

      logStore.execution('DEBUG', '条件规则评估详情', {
        nodeId: context.nodeId,
        evaluationSteps: detailedSteps,
        finalResult: result,
        traceId: context.traceId
      })
    } else {
      conditionDescription = condition
      const msg = {
        payload: context.inputData
      }
      const evalCondition = condition.replace(/msg\.payload/g, 'msg.payload')
      const func = new Function('msg', `return ${evalCondition}`)
      result = Boolean(func(msg))
    }
  } catch (error) {
    executionStatus = 'error'
    errorMessage = String(error instanceof Error ? error.message : error)
    const duration = toMillis() - toMillis(startTime)
    const nodeText = getNodeText(context)
    const inputType = typeof context.inputData
    const filteredInputData = filterNodeIdFromInputData(context.inputData)

    const message = `条件判断节点 ${nodeText}: 执行错误 | 条件: "${conditionDescription || condition}" | 错误: ${errorMessage} | 入参类型: ${inputType}`
    const details = {
      nodeId: context.nodeId,
      nodeType: context.nodeType,
      executionStatus,
      startTime: startTime.toISOString(),
      duration,
      inputData: filteredInputData,
      outputData: filteredInputData,
      inputType,
      outputType: typeof context.inputData,
      config: {
        condition,
        conditionRules,
        trueOutput,
        falseOutput
      },
      error: errorMessage,
      traceId: context.traceId
    }

    logs.push({ level: 'error', message })
    logStore.execution('ERROR', message, details, duration)

    return createResult(false, context.inputData, logs, message)
  }

  const duration = toMillis() - toMillis(startTime)
  const nodeText = getNodeText(context)
  const inputType = typeof context.inputData
  const outputType = 'object'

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

  const chineseRuleDescriptions = conditionRules && Array.isArray(conditionRules) && conditionRules.length > 0 ? formatConditionRulesToChinese(conditionRules as ConditionRule[], getNodeLabel) : []

  const rawRuleInputData = conditionRules && Array.isArray(conditionRules) && conditionRules.length > 0 ? getConditionRuleInputData(conditionRules as ConditionRule[], executionStore) : context.inputData
  const ruleInputData = filterNodeIdFromInputData(rawRuleInputData)

  const outputPort = result ? 'true' : 'false'
  const portMessage = result ? '输出到 true 端口' : '输出到 false 端口'
  const message = `条件判断节点 ${nodeText}: 执行成功 | ${portMessage}`
  const details = {
    nodeId: context.nodeId,
    nodeType: context.nodeType,
    executionStatus,
    startTime: startTime.toISOString(),
    duration,
    inputData: ruleInputData,
    outputData: { condition: conditionDescription || condition, result, outputPort, payload: context.inputData },
    inputType,
    outputType,
    config: {
      condition,
      conditionRules,
      trueOutput,
      falseOutput
    },
    result,
    outputPort,
    conditionRuleDescriptions: chineseRuleDescriptions,
    traceId: context.traceId
  }

  logs.push({ level: 'info', message })
  logStore.execution('INFO', message, details, duration)

  return createResult(true, { condition: conditionDescription || condition, result, outputPort, payload: context.inputData }, logs)
}
