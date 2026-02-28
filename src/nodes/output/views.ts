import { BaseNodeView } from '../base/BaseNodeView'

export class HttpRequestNodeView extends BaseNodeView {
  protected getContentHtml(): string {
    const properties = this.getNodeProperties()
    const method = properties.method || 'GET'
    const url = properties.url || ''
    
    const methodColors: Record<string, string> = {
      'GET': '#52c41a',
      'POST': '#1890ff',
      'PUT': '#fa8c16',
      'DELETE': '#ff4d4f',
      'PATCH': '#722ed1'
    }
    
    const displayUrl = url.length > 25 ? url.substring(0, 25) + '...' : url
    
    return `<div style="display: flex; flex-direction: column; gap: 6px;">
      <div style="display: flex; align-items: center; gap: 6px;">
        <span style="background: ${methodColors[method] || '#8c8c8c'}; color: #fff; padding: 2px 6px; border-radius: 4px; font-size: 10px; font-weight: 600;">${method}</span>
      </div>
      <span style="color: #595959; font-size: 11px; word-break: break-all; overflow: hidden; text-overflow: ellipsis;">${displayUrl || '未配置URL'}</span>
    </div>`
  }
}
