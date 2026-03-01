import { BaseNodeView } from './BaseNodeView'

const DATA_TYPE_COLORS: Record<string, string> = {
  string: '#52c41a',
  number: '#1890ff',
  boolean: '#fa8c16',
  object: '#722ed1',
  array: '#eb2f96',
  any: '#8c8c8c'
}

export class StartNodeView extends BaseNodeView {
  protected getContentHtml(): string {
    const properties = this.getNodeProperties()
    const inputVariables = properties.inputVariables || []

    if (inputVariables.length > 0) {
      const varList = inputVariables
        .slice(0, 3)
        .map((v: any) => {
          const varName = v.name || v
          const varType = v.type || 'any'
          const typeColor = DATA_TYPE_COLORS[varType] || DATA_TYPE_COLORS.any
          return `<span style="display: inline-block; background: #f0f0f0; padding: 2px 6px; border-radius: 4px; margin: 2px; font-size: 11px;">${varName} <span style="color: ${typeColor}; font-size: 10px;">[${varType}]</span></span>`
        })
        .join('')
      const more = inputVariables.length > 3 ? `<span style="color: #8c8c8c;">+${inputVariables.length - 3}</span>` : ''
      return `<div style="display: flex; flex-wrap: wrap; gap: 2px;">${varList}${more}</div>`
    }

    return '<span style="color: #8c8c8c;">点击配置输入变量</span>'
  }
}

const dataTypeColors: Record<string, string> = {
  string: '#52c41a',
  number: '#1890ff',
  boolean: '#fa8c16',
  object: '#722ed1',
  array: '#eb2f96',
  any: '#8c8c8c'
}

export class EndNodeView extends BaseNodeView {
  protected getContentHtml(): string {
    const properties = this.getNodeProperties()
    const outputVariables = properties.outputVariables || []

    if (outputVariables.length > 0) {
      const varList = outputVariables
        .slice(0, 3)
        .map((v: any) => {
          const type = v.type || 'any'
          const color = dataTypeColors[type] || dataTypeColors.any
          return `<span style="display: inline-flex; align-items: center; gap: 4px; background: #f0f0f0; padding: 2px 6px; border-radius: 4px; margin: 2px; font-size: 11px;">
          <span>${v.name || v}</span>
          <span style="color: ${color}; font-size: 10px;">${type}</span>
        </span>`
        })
        .join('')
      const more = outputVariables.length > 3 ? `<span style="color: #8c8c8c;">+${outputVariables.length - 3}</span>` : ''
      return `<div style="display: flex; flex-wrap: wrap; gap: 2px;">${varList}${more}</div>`
    }

    return '<span style="color: #8c8c8c;">点击配置输出变量</span>'
  }
}
