import LogicFlow from '@logicflow/core'
import { RectNode, RectNodeModel, DiamondNode, DiamondNodeModel } from '@logicflow/core'

export const registerCustomNodes = (lf: LogicFlow) => {
  lf.register({
    type: 'input',
    view: RectNode,
    model: class InputNodeModel extends RectNodeModel {
      initNodeData(data: any) {
        super.initNodeData(data)
        this.width = 140
        this.height = 80
        this.radius = 8
        this.text = data.text || '输入'
        this.properties = {
          data: data.properties?.data || '',
          operation: 'identity'
        }
      }

      getNodeStyle() {
        const style = super.getNodeStyle()
        style.fill = '#f6ffed'
        style.stroke = '#52c41a'
        style.strokeWidth = 2
        return style
      }

      getTextStyle() {
        const style = super.getTextStyle()
        style.fontSize = 14
        style.fill = '#262626'
        return style
      }
    }
  })

  lf.register({
    type: 'process',
    view: RectNode,
    model: class ProcessNodeModel extends RectNodeModel {
      initNodeData(data: any) {
        super.initNodeData(data)
        this.width = 140
        this.height = 80
        this.radius = 8
        this.text = data.text || '处理'
        this.properties = {
          data: data.properties?.data || '',
          operation: data.properties?.operation || 'identity'
        }
      }

      getNodeStyle() {
        const style = super.getNodeStyle()
        style.fill = '#e6f7ff'
        style.stroke = '#1890ff'
        style.strokeWidth = 2
        return style
      }

      getTextStyle() {
        const style = super.getTextStyle()
        style.fontSize = 14
        style.fill = '#262626'
        return style
      }
    }
  })

  lf.register({
    type: 'output',
    view: RectNode,
    model: class OutputNodeModel extends RectNodeModel {
      initNodeData(data: any) {
        super.initNodeData(data)
        this.width = 140
        this.height = 80
        this.radius = 8
        this.text = data.text || '输出'
        this.properties = {
          data: data.properties?.data || ''
        }
      }

      getNodeStyle() {
        const style = super.getNodeStyle()
        style.fill = '#f9f0ff'
        style.stroke = '#722ed1'
        style.strokeWidth = 2
        return style
      }

      getTextStyle() {
        const style = super.getTextStyle()
        style.fontSize = 14
        style.fill = '#262626'
        return style
      }
    }
  })

  lf.register({
    type: 'condition',
    view: DiamondNode,
    model: class ConditionNodeModel extends DiamondNodeModel {
      initNodeData(data: any) {
        super.initNodeData(data)
        ;(this as any).width = 120
        ;(this as any).height = 80
        this.text = data.text || '条件'
        this.properties = {
          data: data.properties?.data || '',
          condition: data.properties?.condition || 'true'
        }
      }

      getNodeStyle() {
        const style = super.getNodeStyle()
        style.fill = '#fff7e6'
        style.stroke = '#fa8c16'
        style.strokeWidth = 2
        return style
      }

      getTextStyle() {
        const style = super.getTextStyle()
        style.fontSize = 14
        style.fill = '#262626'
        return style
      }
    }
  })
}
