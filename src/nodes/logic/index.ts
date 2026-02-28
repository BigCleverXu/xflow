import { h, type Point } from '@logicflow/core'
import { BaseHtmlNodeModel } from '../base/BaseHtmlNodeModel'
import { nodeRegistry } from '../registry'
import {
  DataType,
  SwitchRuleItem,
  isSwitchRule,
  isSwitchConditionGroup
} from '@/types/model/node'
import { ConditionLogicNodeView, SwitchLogicNodeView, DelayLogicNodeView } from './views'

class ConditionLogicNodeModel extends BaseHtmlNodeModel {
  getDefaultText(): string {
    return '条件判断'
  }

  getDefaultProperties(): Record<string, any> {
    return {
      conditionRules: []
    }
  }

  getDefaultOutputDataType(): DataType {
    return DataType.ANY
  }

  getDefaultAnchor() {
    const { x, y, width, height, id } = this

    return [
      {
        x: x - width / 2,
        y: y,
        id: `${id}_input`,
        type: 'input' as const,
        name: '输入'
      },
      {
        x: x + width / 2,
        y: y - height / 4,
        id: `${id}_output_true`,
        type: 'output' as const,
        name: 'true'
      },
      {
        x: x + width / 2,
        y: y + height / 4,
        id: `${id}_output_false`,
        type: 'output' as const,
        name: 'false'
      }
    ]
  }

  getAnchorStyle(anchorInfo?: Point | any): Record<string, any> {
    const anchor = anchorInfo as any
    const baseStyle = {
      r: 4,
      fill: '#fff',
      strokeWidth: 2,
      hover: {
        r: 6,
        fillOpacity: 0.5,
        strokeWidth: 2
      }
    }

    if (anchor && anchor.id && anchor.id.includes('_output_true')) {
      return {
        ...baseStyle,
        stroke: '#52c41a',
        hover: {
          ...baseStyle.hover,
          fill: '#52c41a',
          stroke: '#389e0d'
        }
      }
    }

    if (anchor && anchor.id && anchor.id.includes('_output_false')) {
      return {
        ...baseStyle,
        stroke: '#ff4d4f',
        hover: {
          ...baseStyle.hover,
          fill: '#ff4d4f',
          stroke: '#cf1322'
        }
      }
    }

    return {
      ...baseStyle,
      stroke: '#fa8c16',
      hover: {
        ...baseStyle.hover,
        fill: '#fa8c16',
        stroke: '#d46b08'
      }
    }
  }

  initNodeData(data: any) {
    super.initNodeData(data)
    this.setNodeCategory('logic')
  }
}

nodeRegistry.registerNode({
  type: 'condition-logic',
  view: ConditionLogicNodeView,
  model: ConditionLogicNodeModel,
  category: 'logic',
  description: '条件判断节点',
  outputDataType: DataType.ANY
})

class SwitchLogicNodeModel extends BaseHtmlNodeModel {
  getDefaultText(): string {
    return '开关'
  }

  getDefaultProperties(): Record<string, any> {
    return {
      switchRules: [] as SwitchRuleItem[]
    }
  }

  getDefaultOutputDataType(): DataType {
    return DataType.ANY
  }

  getDefaultAnchor() {
    const { x, y, width, height, id } = this
    const anchors: any[] = [
      {
        x: x - width / 2,
        y: y,
        id: `${id}_input`,
        type: 'input' as const,
        name: '输入'
      }
    ]

    const switchRules = this.properties.switchRules as SwitchRuleItem[]
    const outputCount = switchRules.length
    const totalOutputs = outputCount + 1

    if (totalOutputs === 0) {
      return anchors
    }

    const outputAnchors: any[] = []
    let outputIndex = 0

    for (const rule of switchRules) {
      const label = this.getRuleLabel(rule)
      const yPos = this.calculateAnchorY(y, height, outputIndex, totalOutputs)
      outputAnchors.push({
        x: x + width / 2,
        y: yPos,
        id: `${id}_output_${outputIndex}`,
        type: 'output' as const,
        name: label
      })
      outputIndex++
    }

    const yPos = this.calculateAnchorY(y, height, outputIndex, totalOutputs)
    outputAnchors.push({
      x: x + width / 2,
      y: yPos,
      id: `${id}_output_default`,
      type: 'output' as const,
      name: '默认'
    })

    return [...anchors, ...outputAnchors]
  }

  private getRuleLabel(rule: SwitchRuleItem): string {
    if (isSwitchRule(rule)) {
      return rule.label || '条件'
    }
    if (isSwitchConditionGroup(rule)) {
      return rule.label || `组(${rule.rules.length})`
    }
    return '条件'
  }

  private calculateAnchorY(
    centerY: number,
    nodeHeight: number,
    index: number,
    total: number
  ): number {
    if (total === 1) {
      return centerY
    }
    const spacing = nodeHeight / (total + 1)
    return centerY - nodeHeight / 2 + spacing * (index + 1)
  }

  getAnchorStyle(anchorInfo?: Point | any): Record<string, any> {
    const anchor = anchorInfo as any
    const baseStyle = {
      r: 4,
      fill: '#fff',
      strokeWidth: 2,
      hover: {
        r: 6,
        fillOpacity: 0.5,
        strokeWidth: 2
      }
    }

    if (anchor && anchor.id && anchor.id.includes('_output_default')) {
      return {
        ...baseStyle,
        stroke: '#8c8c8c',
        hover: {
          ...baseStyle.hover,
          fill: '#8c8c8c',
          stroke: '#595959'
        }
      }
    }

    if (anchor && anchor.id && anchor.id.includes('_output_')) {
      return {
        ...baseStyle,
        stroke: '#1890ff',
        hover: {
          ...baseStyle.hover,
          fill: '#1890ff',
          stroke: '#096dd9'
        }
      }
    }

    return {
      ...baseStyle,
      stroke: '#fa8c16',
      hover: {
        ...baseStyle.hover,
        fill: '#fa8c16',
        stroke: '#d46b08'
      }
    }
  }

  initNodeData(data: any) {
    super.initNodeData(data)
    this.setNodeCategory('logic')
  }
}

nodeRegistry.registerNode({
  type: 'switch-logic',
  view: SwitchLogicNodeView,
  model: SwitchLogicNodeModel,
  category: 'logic',
  description: '开关节点',
  outputDataType: DataType.ANY
})

class DelayLogicNodeModel extends BaseHtmlNodeModel {
  getDefaultText(): string {
    return '延迟'
  }

  getDefaultProperties(): Record<string, any> {
    return {
      timeout: 1000,
      units: 'milliseconds'
    }
  }

  getDefaultOutputDataType(): DataType {
    return DataType.ANY
  }

  initNodeData(data: any) {
    super.initNodeData(data)
    this.setNodeCategory('logic')
  }
}

nodeRegistry.registerNode({
  type: 'delay-logic',
  view: DelayLogicNodeView,
  model: DelayLogicNodeModel,
  category: 'logic',
  description: '延迟节点',
  outputDataType: DataType.ANY
})

export { ConditionLogicNodeModel, SwitchLogicNodeModel, DelayLogicNodeModel }
export * from './views'
