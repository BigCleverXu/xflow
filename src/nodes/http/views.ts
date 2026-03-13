import { BaseNodeView } from '@/nodes/base/BaseNodeView'
import { DataType } from '@/types/model/node'
import { DATA_TYPE_COLORS } from '@/config/colors'
import { HTTP_METHOD_COLORS, type HttpMethod } from '@/config/httpConfig'

export class HttpNodeView extends BaseNodeView {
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
        const nodeName =
          (nodeModel as any).text?.value || (nodeModel as any).text || nodeId
        return `{${nodeName}.${propertyPath}}`
      }
      return `{${nodeId}.${propertyPath}}`
    })
  }

  protected getContentHtml(): string {
    const properties = this.getNodeProperties()
    const method = (properties.method || 'GET') as HttpMethod
    const url = properties.url || ''
    const outputProperties = properties.outputProperties || []

    const parsedUrl = this.parseUrlVariables(url)

    const outputPropsHtml = outputProperties
      .map((prop: any) => {
        const type = prop.type || DataType.STRING
        const color = DATA_TYPE_COLORS[type] || DATA_TYPE_COLORS.any
        return `<span style="display: inline-flex; align-items: center; gap: 2px; background: #f5f5f5; padding: 2px 4px; border-radius: 3px; margin: 2px; font-size: 12px;">
        <span style="color: #595959;">${prop.name}</span>
        <span style="color: ${color};">[${type}]</span>
      </span>`
      })
      .join('')

    return `<div style="display: flex; flex-direction: column; gap: 6px; padding-bottom: 6px;">
      <div style="display: flex; align-items: flex-start; gap: 6px;">
        <span style="background: ${HTTP_METHOD_COLORS[method] || '#8c8c8c'}; color: #fff; padding: 2px 8px; border-radius: 4px; font-size: 12px; font-weight: 600; white-space: nowrap;">${method}</span>
        <span style="color: #595959; font-size: 12px; word-break: break-all; overflow: visible; flex: 1; line-height: 1.5;">${parsedUrl || '未配置URL'}</span>
      </div>
      <div style="display: flex; flex-wrap: wrap; gap: 4px; border-top: 1px solid #e8e8e8; padding-top: 6px; margin-top: 2px;">
        <span style="color: #8c8c8c; font-size: 12px; margin-right: 4px;">输出:</span>
        ${outputPropsHtml || '<span style="color: #8c8c8c; font-size: 12px;">无输出属性</span>'}
      </div>
    </div>`
  }
}
