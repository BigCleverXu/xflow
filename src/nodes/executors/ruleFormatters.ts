import {
  ConditionOperator,
  type ConditionRule,
  type SwitchRule,
  type SwitchConditionGroup,
  type SwitchRuleItem,
  isSwitchRule,
  isSwitchConditionGroup
} from '@/types/model/node'

export function getOperatorChineseLabel(operator: ConditionOperator): string {
  const labelMap: Record<ConditionOperator, string> = {
    [ConditionOperator.GT]: '大于',
    [ConditionOperator.LT]: '小于',
    [ConditionOperator.EQ]: '等于',
    [ConditionOperator.NE]: '不等于',
    [ConditionOperator.GTE]: '大于等于',
    [ConditionOperator.LTE]: '小于等于',
    [ConditionOperator.CONTAINS]: '包含',
    [ConditionOperator.NOT_CONTAINS]: '不包含',
    [ConditionOperator.IS_EMPTY]: '为空',
    [ConditionOperator.IS_NOT_EMPTY]: '不为空'
  }
  return labelMap[operator] || operator
}

function formatSourceProperty(
  sourceNodeId: string | undefined,
  sourceFieldPath: string | undefined,
  getNodeLabel: (nodeId: string) => string
): string {
  if (!sourceNodeId) {
    return '输入数据'
  }
  const nodeLabel = getNodeLabel(sourceNodeId)
  if (sourceFieldPath) {
    return `${nodeLabel}.${sourceFieldPath}`
  }
  return nodeLabel
}

function formatTargetValue(
  targetType: 'node' | 'fixed',
  targetNodeId: string | undefined,
  targetFieldPath: string | undefined,
  fixedValue: any,
  getNodeLabel: (nodeId: string) => string
): string {
  if (targetType === 'node' && targetNodeId) {
    const nodeLabel = getNodeLabel(targetNodeId)
    if (targetFieldPath) {
      return `${nodeLabel}.${targetFieldPath}`
    }
    return nodeLabel
  }
  return String(fixedValue ?? '')
}

function isUnaryOperator(operator: ConditionOperator): boolean {
  return operator === ConditionOperator.IS_EMPTY || operator === ConditionOperator.IS_NOT_EMPTY
}

export function formatConditionRuleToChinese(
  rule: ConditionRule,
  getNodeLabel: (nodeId: string) => string,
  index: number = 0
): string {
  const parts: string[] = []

  if (index > 0 && rule.logicRelation) {
    parts.push(rule.logicRelation === 'AND' ? '且' : '或')
  }

  const sourceProperty = formatSourceProperty(
    rule.sourceNodeId,
    rule.sourceFieldPath,
    getNodeLabel
  )
  parts.push(sourceProperty)

  const operatorLabel = getOperatorChineseLabel(rule.operator)
  parts.push(operatorLabel)

  if (!isUnaryOperator(rule.operator)) {
    const targetValue = formatTargetValue(
      rule.targetType,
      rule.targetNodeId,
      rule.targetFieldPath,
      rule.fixedValue,
      getNodeLabel
    )
    parts.push(targetValue)
  }

  return parts.join(' ')
}

export function formatSwitchRuleToChinese(
  rule: SwitchRule,
  getNodeLabel: (nodeId: string) => string
): string {
  const parts: string[] = []

  if (rule.label) {
    parts.push(`[${rule.label}]`)
  }

  const sourceProperty = formatSourceProperty(
    rule.sourceNodeId,
    rule.sourceFieldPath,
    getNodeLabel
  )
  parts.push(sourceProperty)

  const operatorLabel = getOperatorChineseLabel(rule.operator)
  parts.push(operatorLabel)

  if (!isUnaryOperator(rule.operator)) {
    const targetValue = formatTargetValue(
      rule.targetType,
      rule.targetNodeId,
      rule.targetFieldPath,
      rule.fixedValue,
      getNodeLabel
    )
    parts.push(targetValue)
  }

  return parts.join(' ')
}

export function formatConditionGroupToChinese(
  group: SwitchConditionGroup,
  getNodeLabel: (nodeId: string) => string
): string {
  const parts: string[] = []

  const groupLabel = group.label || ''
  parts.push(`条件组[${groupLabel}]:`)

  const ruleDescriptions = group.rules.map(rule => formatSwitchRuleToChinese(rule, getNodeLabel))
  const logicLabel = group.logic === 'AND' ? ' 且 ' : ' 或 '
  parts.push(ruleDescriptions.join(logicLabel))

  return parts.join(' ')
}

export function formatConditionRulesToChinese(
  rules: ConditionRule[],
  getNodeLabel: (nodeId: string) => string
): string[] {
  return rules.map((rule, index) => formatConditionRuleToChinese(rule, getNodeLabel, index))
}

export function formatSwitchRulesToChinese(
  rules: SwitchRuleItem[],
  getNodeLabel: (nodeId: string) => string
): string[] {
  return rules.map(rule => {
    if (isSwitchRule(rule)) {
      return formatSwitchRuleToChinese(rule, getNodeLabel)
    }
    if (isSwitchConditionGroup(rule)) {
      return formatConditionGroupToChinese(rule, getNodeLabel)
    }
    return ''
  })
}
