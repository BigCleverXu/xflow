import { BaseNodeView } from '../base/BaseNodeView'
import type { ConditionRule } from '@/types/model/node'

export class ConditionLogicNodeView extends BaseNodeView {
  private getNodeName(nodeId: string | undefined): string {
    if (!nodeId) return '未知节点'
    const nodeModel = this.props.graphModel.getNodeModelById(nodeId)
    if (!nodeModel) return nodeId
    return (nodeModel as any).text?.value || (nodeModel as any).text || nodeId
  }

  private formatTargetValue(rule: ConditionRule): string {
    if (rule.targetType === 'fixed') {
      const value = rule.fixedValue
      if (value === null || value === undefined) return '空'
      if (typeof value === 'string') return `"${value}"`
      return String(value)
    }
    const targetNodeName = this.getNodeName(rule.targetNodeId)
    const targetField = rule.targetFieldPath || ''
    return targetField ? `${targetNodeName}.${targetField}` : targetNodeName
  }

  private formatConditionRule(rule: ConditionRule): string {
    const sourceNodeName = this.getNodeName(rule.sourceNodeId)
    const sourceField = rule.sourceFieldPath || ''
    const source = sourceField ? `${sourceNodeName}.${sourceField}` : sourceNodeName
    const operator = rule.operator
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

    const ruleItems = displayRules.map((rule, index) => {
      const expression = this.formatConditionRule(rule)
      const logicLabel = index < displayRules.length - 1
        ? `<span style="color: #1890ff; font-size: 10px; margin-left: 4px;">${this.getLogicRelationLabel(conditionRules[index + 1]?.logicRelation)}</span>`
        : ''
      return `<div style="display: flex; align-items: center; gap: 4px;">
        <span style="background: #f0f5ff; color: #2f54eb; padding: 2px 6px; border-radius: 4px; font-size: 10px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 150px;">${expression}</span>
        ${logicLabel}
      </div>`
    }).join('')

    const moreHtml = remaining > 0
      ? `<span style="color: #8c8c8c; font-size: 10px;">+${remaining}</span>`
      : ''

    return `<div style="display: flex; flex-direction: column; gap: 2px;">
      ${ruleItems}
      ${moreHtml}
    </div>`
  }
}

export class SwitchLogicNodeView extends BaseNodeView {
  protected getContentHtml(): string {
    const properties = this.getNodeProperties()
    const switchRules = properties.switchRules || []
    
    if (switchRules.length > 0) {
      const ruleLabels = switchRules.slice(0, 3).map((rule: any, index: number) => {
        const label = rule.label || `条件${index + 1}`
        return `<span style="background: #e6f7ff; color: #1890ff; padding: 2px 6px; border-radius: 4px; font-size: 10px; margin: 2px;">${label}</span>`
      }).join('')
      const more = switchRules.length > 3 ? `<span style="color: #8c8c8c; font-size: 10px;">+${switchRules.length - 3}</span>` : ''
      
      return `<div style="display: flex; flex-direction: column; gap: 4px;">
        <div style="display: flex; flex-wrap: wrap; gap: 2px;">${ruleLabels}${more}</div>
        <span style="background: #fafafa; color: #8c8c8c; padding: 2px 6px; border-radius: 4px; font-size: 10px;">默认</span>
      </div>`
    }
    
    return '<span style="color: #8c8c8c;">点击配置分支规则</span>'
  }
}

export class DelayLogicNodeView extends BaseNodeView {
  protected getContentHtml(): string {
    const properties = this.getNodeProperties()
    const timeout = properties.timeout || 1000
    const units = properties.units || 'milliseconds'
    
    const unitLabels: Record<string, string> = {
      'milliseconds': '毫秒',
      'seconds': '秒',
      'minutes': '分钟'
    }
    
    return `<div style="display: flex; align-items: center; gap: 8px;">
      <span style="color: #8c8c8c;">延迟时间:</span>
      <span style="background: #fff7e6; color: #fa8c16; padding: 2px 8px; border-radius: 4px; font-size: 12px; font-weight: 500;">${timeout} ${unitLabels[units] || units}</span>
    </div>`
  }
}
