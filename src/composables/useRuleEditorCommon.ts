import { ConditionOperator, type SwitchRule } from '@/types/model/node'
import { ConditionRule } from '@/types/model/node'
import { OPERATOR_OPTIONS } from '@/config/nodeConstants'
import { formatNumberForDisplay } from '@/utils/typeConversion'
import type { UpstreamNode } from '@/composables/useUpstreamNodes'

export type RuleWithSource = ConditionRule | SwitchRule

export const getSourceDisplay = (
  rule: RuleWithSource,
  upstreamNodes: UpstreamNode[],
): string => {
  if (!rule.sourceNodeId) return '选择源属性...'
  const node = upstreamNodes.find((n) => n.id === rule.sourceNodeId)
  if (!node) return '选择源属性...'
  if (rule.sourceFieldPath) {
    return `${node.label}.${rule.sourceFieldPath}`
  }
  return node.label
}

export const getTargetDisplay = (
  rule: RuleWithSource,
  upstreamNodes: UpstreamNode[],
): string => {
  if (rule.targetType === 'fixed') {
    return rule.fixedValue !== undefined
      ? formatNumberForDisplay(rule.fixedValue as number)
      : '输入固定值...'
  }
  if (!rule.targetNodeId) return '选择目标属性...'
  const node = upstreamNodes.find((n) => n.id === rule.targetNodeId)
  if (!node) return '选择目标属性...'
  if (rule.targetFieldPath) {
    return `${node.label}.${rule.targetFieldPath}`
  }
  return node.label
}

export const getOperatorLabel = (operator: ConditionOperator): string => {
  const option = OPERATOR_OPTIONS.find((o) => o.value === operator)
  return option ? option.label : operator
}

export const isNoTargetOperator = (operator: ConditionOperator): boolean => {
  return (
    operator === ConditionOperator.IS_EMPTY ||
    operator === ConditionOperator.IS_NOT_EMPTY
  )
}

export const getRulePreview = (
  rule: RuleWithSource,
  upstreamNodes: UpstreamNode[],
): string => {
  const source = getSourceDisplay(rule, upstreamNodes)
  const operator = getOperatorLabel(rule.operator)
  if (isNoTargetOperator(rule.operator)) {
    return `${source} ${operator}`
  }
  const target = getTargetDisplay(rule, upstreamNodes)
  return `${source} ${operator} ${target}`
}

export function useRuleEditorCommon(upstreamNodes: UpstreamNode[]) {
  return {
    getSourceDisplay: (rule: RuleWithSource) =>
      getSourceDisplay(rule, upstreamNodes),
    getTargetDisplay: (rule: RuleWithSource) =>
      getTargetDisplay(rule, upstreamNodes),
    getOperatorLabel,
    isNoTargetOperator,
    getRulePreview: (rule: RuleWithSource) =>
      getRulePreview(rule, upstreamNodes),
  }
}
