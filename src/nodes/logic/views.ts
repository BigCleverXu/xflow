import { BaseNodeView } from '../base/BaseNodeView'
import type { ConditionRule, SwitchRule, SwitchRuleItem } from '@/types/model/node'
import { isSwitchRule, isSwitchConditionGroup } from '@/types/model/node'

function getNodeName(graphModel: any, nodeId: string | undefined): string {
  if (!nodeId) return '未知节点'
  const nodeModel = graphModel.getNodeModelById(nodeId)
  if (!nodeModel) return nodeId
  return (nodeModel as any).text?.value || (nodeModel as any).text || nodeId
}

function formatTargetValue(targetType: string | undefined, targetNodeId: string | undefined, targetFieldPath: string | undefined, fixedValue: any, graphModel: any): string {
  if (targetType === 'fixed') {
    if (fixedValue === null || fixedValue === undefined) return '空'
    if (typeof fixedValue === 'string') return `"${fixedValue}"`
    return String(fixedValue)
  }
  const targetNodeName = getNodeName(graphModel, targetNodeId)
  const targetField = targetFieldPath || ''
  return targetField ? `${targetNodeName}.${targetField}` : targetNodeName
}

function formatSwitchRule(rule: SwitchRule, graphModel: any): string {
  const sourceNodeName = getNodeName(graphModel, rule.sourceNodeId)
  const sourceField = rule.sourceFieldPath || ''
  const source = sourceField ? `${sourceNodeName}.${sourceField}` : sourceNodeName
  const operator = rule.operator
  const target = formatTargetValue(rule.targetType, rule.targetNodeId, rule.targetFieldPath, rule.fixedValue, graphModel)

  if (operator === 'is_empty') return `${source} 为空`
  if (operator === 'is_not_empty') return `${source} 不为空`

  return `${source} ${operator} ${target}`
}

function formatSwitchRuleItem(item: SwitchRuleItem, graphModel: any): string {
  if (isSwitchRule(item)) {
    return formatSwitchRule(item, graphModel)
  }
  if (isSwitchConditionGroup(item)) {
    const logicLabel = item.logic === 'OR' ? '或' : '且'
    const rulesStr = item.rules.map(r => formatSwitchRule(r, graphModel)).join(` ${logicLabel} `)
    return rulesStr
  }
  return '未知规则'
}

export class ConditionLogicNodeView extends BaseNodeView {
  private getNodeName(nodeId: string | undefined): string {
    return getNodeName(this.props.graphModel, nodeId)
  }

  private formatTargetValue(rule: ConditionRule): string {
    return formatTargetValue(rule.targetType, rule.targetNodeId, rule.targetFieldPath, rule.fixedValue, this.props.graphModel)
  }

  private formatConditionRule(rule: ConditionRule): string {
    const sourceNodeName = this.getNodeName(rule.sourceNodeId)
    const sourceField = rule.sourceFieldPath || ''
    const source = sourceField ? `${sourceNodeName}.${sourceField}` : sourceNodeName
    const operator = rule.operator

    if (operator === 'is_empty') return `${source} 为空`
    if (operator === 'is_not_empty') return `${source} 不为空`

    const target = this.formatTargetValue(rule)
    return `${source} ${operator} ${target}`
  }

  private getLogicRelationLabel(relation: string | undefined): string {
    return relation === 'OR' ? '或' : '且'
  }

  protected getContentHtml(): string {
    const properties = this.getNodeProperties()
    const conditionRules: ConditionRule[] = properties.conditionRules || []

    if (conditionRules.length === 0) {
      return '<span style="color: #8c8c8c;">点击配置条件规则</span>'
    }

    const displayRules = conditionRules.slice(0, 3)
    const remaining = conditionRules.length - 3

    const ruleItems = displayRules
      .map((rule, index) => {
        const expression = this.formatConditionRule(rule)
        const logicLabel = index < displayRules.length - 1 ? `<span style="color: #1890ff; font-size: 10px; margin-left: 4px;">${this.getLogicRelationLabel(conditionRules[index + 1]?.logicRelation)}</span>` : ''
        return `<div style="display: flex; align-items: center; gap: 4px;">
        <span style="background: #f0f5ff; color: #2f54eb; padding: 2px 6px; border-radius: 4px; font-size: 10px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 150px;">${expression}</span>
        ${logicLabel}
      </div>`
      })
      .join('')

    const moreHtml = remaining > 0 ? `<span style="color: #8c8c8c; font-size: 10px;">+${remaining}</span>` : ''

    return `<div style="display: flex; flex-direction: column; gap: 2px;">
      ${ruleItems}
      ${moreHtml}
    </div>`
  }
}

export class SwitchLogicNodeView extends BaseNodeView {
  private getLogicRelationLabel(relation: string | undefined): string {
    return relation === 'OR' ? '或' : '且'
  }

  protected getContentHtml(): string {
    const properties = this.getNodeProperties()
    const switchRules: SwitchRuleItem[] = properties.switchRules || []
    const switchRulesLogic: string = properties.switchRulesLogic || 'OR'

    if (switchRules.length === 0) {
      return '<span style="color: #8c8c8c;">点击配置分支规则</span>'
    }

    const displayRules = switchRules.slice(0, 3)
    const remaining = switchRules.length - 3

    const ruleItems = displayRules
      .map((item, index) => {
        const expression = formatSwitchRuleItem(item, this.props.graphModel)
        const logicLabel = index < displayRules.length - 1 ? `<span style="color: #1890ff; font-size: 10px; margin-left: 4px;">${this.getLogicRelationLabel(switchRulesLogic)}</span>` : ''
        return `<div style="display: flex; align-items: center; gap: 4px;">
        <span style="background: #e6f7ff; color: #1890ff; padding: 2px 6px; border-radius: 4px; font-size: 10px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 200px;">${expression}</span>
        ${logicLabel}
      </div>`
      })
      .join('')

    const moreHtml = remaining > 0 ? `<span style="color: #8c8c8c; font-size: 10px;">+${remaining}</span>` : ''

    return `<div style="display: flex; flex-direction: column; gap: 2px;">
      ${ruleItems}
      ${moreHtml}
    </div>`
  }
}

export class DelayLogicNodeView extends BaseNodeView {
  protected getContentHtml(): string {
    const properties = this.getNodeProperties()
    const timeout = properties.timeout || 1000
    const units = properties.units || 'milliseconds'

    const unitLabels: Record<string, string> = {
      milliseconds: '毫秒',
      seconds: '秒',
      minutes: '分钟'
    }

    return `<div style="display: flex; align-items: center; gap: 8px;">
      <span style="color: #8c8c8c;">延迟时间:</span>
      <span style="background: #fff7e6; color: #fa8c16; padding: 2px 8px; border-radius: 4px; font-size: 12px; font-weight: 500;">${timeout} ${unitLabels[units] || units}</span>
    </div>`
  }
}
