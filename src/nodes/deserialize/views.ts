import { BaseNodeView } from '@/nodes/base/BaseNodeView'
import { DataType } from '@/types/model/node'
import { DATA_TYPE_COLORS } from '@/config/colors'

export class DeserializeNodeView extends BaseNodeView {
  private getNodeNameById(nodeId: string): string {
    const graphModel = this.props.graphModel
    if (!graphModel) return nodeId
    const nodeModel = graphModel.getNodeModelById(nodeId)
    if (nodeModel) {
      return (nodeModel as any).text?.value || (nodeModel as any).text || nodeId
    }
    return nodeId
  }

  protected getContentHtml(): string {
    const properties = this.getNodeProperties()
    const inputValue = properties.inputValue
    const outputProperties = properties.outputProperties || []

    let inputHtml = ''
    if (
      inputValue &&
      inputValue.valueType === 'node' &&
      inputValue.sourceNodeId
    ) {
      const nodeName = this.getNodeNameById(inputValue.sourceNodeId)
      const fieldPath = inputValue.sourceFieldPath || '全部'
      inputHtml = `<span style="color: #1890ff;">${nodeName}.${fieldPath}</span>`
    } else if (
      inputValue &&
      inputValue.valueType === 'fixed' &&
      inputValue.fixedValue !== undefined
    ) {
      const displayValue = String(inputValue.fixedValue).substring(0, 30)
      inputHtml = `<span style="color: #52c41a;">固定值: ${displayValue}${String(inputValue.fixedValue).length > 30 ? '...' : ''}</span>`
    } else {
      inputHtml = '<span style="color: #8c8c8c;">点击配置输入数据</span>'
    }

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
      <div style="display: flex; align-items: center; gap: 6px;">
        <span style="color: #8c8c8c; font-size: 12px; margin-right: 4px;">输入:</span>
        ${inputHtml}
      </div>
      <div style="display: flex; flex-wrap: wrap; gap: 4px; border-top: 1px solid #e8e8e8; padding-top: 6px; margin-top: 2px;">
        <span style="color: #8c8c8c; font-size: 12px; margin-right: 4px;">输出:</span>
        ${outputPropsHtml || '<span style="color: #8c8c8c; font-size: 12px;">无输出属性</span>'}
      </div>
    </div>`
  }
}
