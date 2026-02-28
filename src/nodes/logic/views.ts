import { BaseNodeView } from '../base/BaseNodeView'

export class ConditionLogicNodeView extends BaseNodeView {
  protected getContentHtml(): string {
    const properties = this.getNodeProperties()
    const conditionRules = properties.conditionRules || []
    
    if (conditionRules.length > 0) {
      return `<div style="display: flex; flex-direction: column; gap: 4px;">
        <span style="color: #8c8c8c; font-size: 11px;">条件数量: ${conditionRules.length}</span>
        <div style="display: flex; gap: 8px;">
          <span style="background: #f6ffed; color: #52c41a; padding: 2px 6px; border-radius: 4px; font-size: 10px;">True</span>
          <span style="background: #fff1f0; color: #ff4d4f; padding: 2px 6px; border-radius: 4px; font-size: 10px;">False</span>
        </div>
      </div>`
    }
    
    return '<span style="color: #8c8c8c;">点击配置条件规则</span>'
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
