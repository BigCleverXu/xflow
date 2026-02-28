import { BaseNodeView } from '../base/BaseNodeView'
import { DataType } from '@/types/model/node'

const DATA_TYPE_COLORS: Record<string, string> = {
  string: '#52c41a',
  number: '#1890ff',
  boolean: '#fa8c16',
  object: '#722ed1',
  array: '#eb2f96',
  any: '#8c8c8c',
  file: '#13c2c2'
}

export class HttpRequestNodeView extends BaseNodeView {
  private parseUrlVariables(url: string): string {
    const graphModel = this.props.graphModel
    return url.replace(/\{\{([^}]+)\}\}/g, (match, expression) => {
      const parts = expression.trim().split('.')
      if (parts.length < 2) {
        return match
      }
      const nodeId = parts[0]
      const propertyPath = parts.slice(1).join('.')
      const nodeModel = graphModel.getNodeModelById(nodeId)
      if (nodeModel) {
        const nodeName = (nodeModel as any).text?.value || (nodeModel as any).text || nodeId
        return `{${nodeName}.${propertyPath}}`
      }
      return `{${nodeId}.${propertyPath}}`
    })
  }

  protected getContentHtml(): string {
    const properties = this.getNodeProperties()
    const method = properties.method || 'GET'
    const url = properties.url || ''
    const outputProperties = properties.outputProperties || []

    const methodColors: Record<string, string> = {
      'GET': '#52c41a',
      'POST': '#1890ff',
      'PUT': '#fa8c16',
      'DELETE': '#ff4d4f',
      'PATCH': '#722ed1'
    }

    const parsedUrl = this.parseUrlVariables(url)
    const displayUrl = parsedUrl.length > 30 ? parsedUrl.substring(0, 30) + '...' : parsedUrl

    const outputPropsHtml = outputProperties.slice(0, 3).map((prop: any) => {
      const type = prop.type || DataType.STRING
      const color = DATA_TYPE_COLORS[type] || DATA_TYPE_COLORS.any
      return `<span style="display: inline-flex; align-items: center; gap: 2px; background: #f5f5f5; padding: 1px 4px; border-radius: 3px; margin: 1px; font-size: 10px;">
        <span style="color: #595959;">${prop.name}</span>
        <span style="color: ${color};">${type}</span>
      </span>`
    }).join('')

    return `<div style="display: flex; flex-direction: column; gap: 4px;">
      <div style="display: flex; align-items: center; gap: 6px;">
        <span style="background: ${methodColors[method] || '#8c8c8c'}; color: #fff; padding: 2px 6px; border-radius: 4px; font-size: 10px; font-weight: 600;">${method}</span>
        <span style="color: #595959; font-size: 10px; word-break: break-all; overflow: hidden; text-overflow: ellipsis; flex: 1;">${displayUrl || '未配置URL'}</span>
      </div>
      <div style="display: flex; flex-wrap: wrap; gap: 2px; border-top: 1px solid #e8e8e8; padding-top: 4px; margin-top: 2px;">
        <span style="color: #8c8c8c; font-size: 9px; margin-right: 2px;">输出:</span>
        ${outputPropsHtml || '<span style="color: #8c8c8c; font-size: 10px;">无输出属性</span>'}
      </div>
    </div>`
  }
}
