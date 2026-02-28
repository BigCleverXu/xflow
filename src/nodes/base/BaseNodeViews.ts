import { BaseNodeView } from './BaseNodeView'

export class StartNodeView extends BaseNodeView {
  protected getContentHtml(): string {
    const properties = this.getNodeProperties()
    const inputVariables = properties.inputVariables || []
    
    if (inputVariables.length > 0) {
      const varList = inputVariables.slice(0, 3).map((v: any) => 
        `<span style="display: inline-block; background: #f0f0f0; padding: 2px 6px; border-radius: 4px; margin: 2px; font-size: 11px;">${v.name || v}</span>`
      ).join('')
      const more = inputVariables.length > 3 ? `<span style="color: #8c8c8c;">+${inputVariables.length - 3}</span>` : ''
      return `<div style="display: flex; flex-wrap: wrap; gap: 2px;">${varList}${more}</div>`
    }
    
    return '<span style="color: #8c8c8c;">点击配置输入变量</span>'
  }
}

export class EndNodeView extends BaseNodeView {
  protected getContentHtml(): string {
    const properties = this.getNodeProperties()
    const outputFormat = properties.outputFormat || 'json'
    
    return `<div style="display: flex; align-items: center; gap: 8px;">
      <span style="color: #8c8c8c;">输出格式:</span>
      <span style="background: #f0f0f0; padding: 2px 8px; border-radius: 4px; font-size: 11px;">${outputFormat.toUpperCase()}</span>
    </div>`
  }
}
