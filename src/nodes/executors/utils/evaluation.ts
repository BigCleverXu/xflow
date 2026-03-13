import {
  ConditionRule,
  SwitchRule,
  SwitchConditionGroup,
  SwitchRuleItem,
  isSwitchRule,
  isSwitchConditionGroup,
} from '@/types/model/node'
import type { NodeExecutionResult } from '@/types/executor'
import { useExecutionStore } from '@/stores/execution'
import { useFlowStore } from '@/stores/flow'
import { getNestedValue, convertToType } from './helpers'
import { compareWithOperator, compareValues } from './comparison'

export const evaluateConditionRule = (
  rule: ConditionRule,
  executionStore: ReturnType<typeof useExecutionStore>,
  inputData: any,
): { result: boolean; error?: string } => {
  let sourceValue: any
  let targetValue: any

  if (rule.sourceNodeId) {
    const nodeOutput = executionStore.getNodeOutput(rule.sourceNodeId)
    if (nodeOutput === undefined) {
      return {
        result: false,
        error: `无法获取节点 ${rule.sourceNodeId} 的输出`,
      }
    }
    sourceValue = rule.sourceFieldPath
      ? getNestedValue(nodeOutput, rule.sourceFieldPath)
      : nodeOutput
  } else {
    sourceValue = inputData
  }

  if (rule.targetType === 'fixed') {
    targetValue = rule.fixedValue
    if (
      sourceValue !== undefined &&
      sourceValue !== null &&
      targetValue !== undefined
    ) {
      const sourceType = typeof sourceValue
      if (
        sourceType === 'boolean' ||
        sourceType === 'number' ||
        sourceType === 'string'
      ) {
        targetValue = convertToType(targetValue, sourceType)
      }
    }
  } else if (rule.targetNodeId) {
    const nodeOutput = executionStore.getNodeOutput(rule.targetNodeId)
    if (nodeOutput === undefined) {
      return {
        result: false,
        error: `无法获取节点 ${rule.targetNodeId} 的输出`,
      }
    }
    targetValue = rule.targetFieldPath
      ? getNestedValue(nodeOutput, rule.targetFieldPath)
      : nodeOutput
  }

  const result = compareValues(sourceValue, targetValue, rule.operator)
  return { result }
}

export const evaluateSwitchRule = (
  rule: SwitchRule,
  executionStore: ReturnType<typeof useExecutionStore>,
  inputData: any,
): { result: boolean; error?: string } => {
  let sourceValue: any

  if (rule.sourceNodeId) {
    const nodeOutput = executionStore.getNodeOutput(rule.sourceNodeId)
    if (nodeOutput === undefined) {
      return {
        result: false,
        error: `无法获取节点 ${rule.sourceNodeId} 的输出`,
      }
    }
    sourceValue = rule.sourceFieldPath
      ? getNestedValue(nodeOutput, rule.sourceFieldPath)
      : nodeOutput
  } else {
    sourceValue = inputData
    if (
      sourceValue &&
      typeof sourceValue === 'object' &&
      !Array.isArray(sourceValue)
    ) {
      if ('payload' in sourceValue) {
        sourceValue = sourceValue.payload
      } else if ('data' in sourceValue) {
        sourceValue = sourceValue.data
      } else if ('value' in sourceValue) {
        sourceValue = sourceValue.value
      }
    }
  }

  let targetValue: any
  if (rule.targetType === 'fixed') {
    targetValue = rule.fixedValue
    if (
      sourceValue !== undefined &&
      sourceValue !== null &&
      targetValue !== undefined
    ) {
      const sourceType = typeof sourceValue
      if (
        sourceType === 'boolean' ||
        sourceType === 'number' ||
        sourceType === 'string'
      ) {
        targetValue = convertToType(targetValue, sourceType)
      }
    }
  } else if (rule.targetNodeId) {
    const nodeOutput = executionStore.getNodeOutput(rule.targetNodeId)
    if (nodeOutput === undefined) {
      return {
        result: false,
        error: `无法获取节点 ${rule.targetNodeId} 的输出`,
      }
    }
    targetValue = rule.targetFieldPath
      ? getNestedValue(nodeOutput, rule.targetFieldPath)
      : nodeOutput
  }

  return compareWithOperator(sourceValue, targetValue, rule.operator)
}

export const evaluateConditionGroup = (
  group: SwitchConditionGroup,
  executionStore: ReturnType<typeof useExecutionStore>,
  inputData: any,
): { result: boolean; errors: string[] } => {
  const errors: string[] = []
  const results: boolean[] = []

  for (const rule of group.rules) {
    const evalResult = evaluateSwitchRule(rule, executionStore, inputData)
    if (evalResult.error) {
      errors.push(evalResult.error)
    }
    results.push(evalResult.result)
  }

  if (results.length === 0) {
    return { result: false, errors }
  }

  let finalResult: boolean
  if (group.logic === 'OR') {
    finalResult = results.some((r) => r)
  } else {
    finalResult = results.every((r) => r)
  }

  return { result: finalResult, errors }
}

export const getConditionRuleInputData = (
  rules: ConditionRule[],
  executionStore: ReturnType<typeof useExecutionStore>,
): Array<Record<string, any>> => {
  const inputData: Array<Record<string, any>> = []
  const flowStore = useFlowStore()

  const getNodeLabel = (nodeId: string): string => {
    const node = flowStore.getNodeById(nodeId)
    if (node) {
      const nodeText = node.text
      const text =
        typeof nodeText === 'string' ? nodeText : nodeText?.value || ''
      return text ? `${text}(${nodeId})` : nodeId
    }
    return nodeId
  }

  for (const rule of rules) {
    const ruleData: Record<string, any> = {}

    if (rule.sourceNodeId) {
      const fieldPath = rule.sourceFieldPath || '全部输出'
      const nodeLabel = getNodeLabel(rule.sourceNodeId)
      const nodeOutput = executionStore.getNodeOutput(rule.sourceNodeId)
      const sourceValue =
        nodeOutput !== undefined
          ? rule.sourceFieldPath
            ? getNestedValue(nodeOutput, rule.sourceFieldPath)
            : nodeOutput
          : undefined
      const key = `${nodeLabel}的${fieldPath}属性`
      ruleData[key] = sourceValue
    }

    if (rule.targetType === 'fixed') {
      ruleData['固定值'] = rule.fixedValue
    } else if (rule.targetNodeId) {
      const fieldPath = rule.targetFieldPath || '全部输出'
      const nodeLabel = getNodeLabel(rule.targetNodeId)
      const nodeOutput = executionStore.getNodeOutput(rule.targetNodeId)
      const targetValue =
        nodeOutput !== undefined
          ? rule.targetFieldPath
            ? getNestedValue(nodeOutput, rule.targetFieldPath)
            : nodeOutput
          : undefined
      const key = `${nodeLabel}的${fieldPath}属性`
      ruleData[key] = targetValue
    }

    if (Object.keys(ruleData).length > 0) {
      inputData.push(ruleData)
    }
  }

  return inputData
}

export const getSwitchRuleInputData = (
  switchRules: SwitchRuleItem[],
  executionStore: ReturnType<typeof useExecutionStore>,
): Array<Record<string, any>> => {
  const inputData: Array<Record<string, any>> = []
  const flowStore = useFlowStore()

  const getNodeLabel = (nodeId: string): string => {
    const node = flowStore.getNodeById(nodeId)
    if (node) {
      const nodeText = node.text
      const text =
        typeof nodeText === 'string' ? nodeText : nodeText?.value || ''
      return text ? `${text}(${nodeId})` : nodeId
    }
    return nodeId
  }

  const processSwitchRule = (rule: SwitchRule): Record<string, any> => {
    const ruleData: Record<string, any> = {}

    if (rule.sourceNodeId) {
      const fieldPath = rule.sourceFieldPath || '全部输出'
      const nodeLabel = getNodeLabel(rule.sourceNodeId)
      const nodeOutput = executionStore.getNodeOutput(rule.sourceNodeId)
      const sourceValue =
        nodeOutput !== undefined
          ? rule.sourceFieldPath
            ? getNestedValue(nodeOutput, rule.sourceFieldPath)
            : nodeOutput
          : undefined
      const key = `${nodeLabel}的${fieldPath}属性`
      ruleData[key] = sourceValue
    }

    if (rule.targetType === 'fixed') {
      ruleData['固定值'] = rule.fixedValue
    } else if (rule.targetNodeId) {
      const fieldPath = rule.targetFieldPath || '全部输出'
      const nodeLabel = getNodeLabel(rule.targetNodeId)
      const nodeOutput = executionStore.getNodeOutput(rule.targetNodeId)
      const targetValue =
        nodeOutput !== undefined
          ? rule.targetFieldPath
            ? getNestedValue(nodeOutput, rule.targetFieldPath)
            : nodeOutput
          : undefined
      const key = `${nodeLabel}的${fieldPath}属性`
      ruleData[key] = targetValue
    }

    return ruleData
  }

  for (const ruleItem of switchRules) {
    if (isSwitchRule(ruleItem)) {
      const ruleData = processSwitchRule(ruleItem)
      if (Object.keys(ruleData).length > 0) {
        inputData.push(ruleData)
      }
    } else if (isSwitchConditionGroup(ruleItem)) {
      for (const rule of ruleItem.rules) {
        const ruleData = processSwitchRule(rule)
        if (Object.keys(ruleData).length > 0) {
          inputData.push(ruleData)
        }
      }
    }
  }

  return inputData
}
