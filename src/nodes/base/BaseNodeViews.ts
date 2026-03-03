import { BaseNodeView } from './BaseNodeView'
import { DATA_TYPE_COLORS } from '@/config/colors'

export class StartNodeView extends BaseNodeView {
  protected getContentHtml(): string {
    const properties = this.getNodeProperties()
    const inputVariables = properties.inputVariables || []

    if (inputVariables.length > 0) {
      const varList = inputVariables
        .map((v: any) => {
          const varName = v.name || v
          const varType = v.type || 'any'
          const typeColor = DATA_TYPE_COLORS[varType] || DATA_TYPE_COLORS.any
          return `<span style="display: inline-block; background: #f0f0f0; padding: 2px 4px; border-radius: 4px; margin: 2px; font-size: 11px;">${varName} <span style="color: ${typeColor}; font-size: 10px;">[${varType}]</span></span>`
        })
        .join('')
      return `<div style="display: flex; flex-wrap: wrap; gap: 2px;">${varList}</div>`
    }

    return '<span style="color: #8c8c8c;">点击配置输入变量</span>'
  }
}

export class EndNodeView extends BaseNodeView {
  protected getContentHtml(): string {
    const properties = this.getNodeProperties()
    const outputVariables = properties.outputVariables || []

    if (outputVariables.length > 0) {
      const varList = outputVariables
        .map((v: any) => {
          const type = v.type || 'any'
          const color = DATA_TYPE_COLORS[type] || DATA_TYPE_COLORS.any
          return `<span style="display: inline-flex; align-items: center; gap: 4px; background: #f0f0f0; padding: 2px 4px; border-radius: 4px; margin: 2px; font-size: 11px;">
          <span>${v.name || v}</span>
          <span style="color: ${color}; font-size: 10px;">[${type}]</span>
        </span>`
        })
        .join('')
      return `<div style="display: flex; flex-wrap: wrap; gap: 2px;">${varList}</div>`
    }

    return '<span style="color: #8c8c8c;">点击配置输出变量</span>'
  }
}
