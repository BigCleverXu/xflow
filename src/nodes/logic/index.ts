/*
 * @Author: xyj
 * @Date: 2026-02-16 11:09:28
 * @LastEditors: xyj
 * @LastEditTime: 2026-02-16 13:58:10
 * @Description: 文件说明
 */
import { RectNode, RectNodeModel, h, type Point } from '@logicflow/core'
import { BaseNodeModel } from '../base/BaseNodeModel'
import type { ExtendedAnchorConfig } from '../base/BaseModel'
import { nodeRegistry } from '../registry'
import {
  DataType,
  LogicRelation,
  SwitchRule,
  SwitchConditionGroup,
  SwitchRuleItem,
  isSwitchRule,
  isSwitchConditionGroup
} from '@/types/model/node'

class ConditionLogicNodeModel extends BaseNodeModel {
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

  getDefaultAnchor(): ExtendedAnchorConfig[] {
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
      r: 6,
      fill: '#fff',
      strokeWidth: 2,
      hover: {
        r: 8,
        fillOpacity: 0.5,
        strokeWidth: 2
      }
    }

    if (anchor && anchor.id && anchor.id.includes('_output_true')) {
      return {
        ...baseStyle,
        stroke: '#52c41a',
        fill: '#f6ffed',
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
        fill: '#fff1f0',
        hover: {
          ...baseStyle.hover,
          fill: '#ff4d4f',
          stroke: '#cf1322'
        }
      }
    }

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

  initNodeData(data: any) {
    super.initNodeData(data)
    this.setNodeCategory('logic')
  }
}

class ConditionLogicNodeView extends RectNode {
  getAnchorShape(anchorData: any) {
    const { x, y, id } = anchorData

    if (id && id.includes('_output_true')) {
      return h('g', {}, [
        h('circle', {
          cx: x,
          cy: y,
          r: 6,
          fill: '#f6ffed',
          stroke: '#52c41a',
          strokeWidth: 2
        }),
        h(
          'text',
          {
            x: x + 12,
            y: y + 4,
            fontSize: 11,
            fill: '#52c41a',
            fontWeight: 'bold'
          },
          ['T']
        )
      ])
    }

    if (id && id.includes('_output_false')) {
      return h('g', {}, [
        h('circle', {
          cx: x,
          cy: y,
          r: 6,
          fill: '#fff1f0',
          stroke: '#ff4d4f',
          strokeWidth: 2
        }),
        h(
          'text',
          {
            x: x + 12,
            y: y + 4,
            fontSize: 11,
            fill: '#ff4d4f',
            fontWeight: 'bold'
          },
          ['F']
        )
      ])
    }

    return null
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

class SwitchLogicNodeModel extends BaseNodeModel {
  getDefaultText(): string {
    return '开关'
  }

  getDefaultProperties(): Record<string, any> {
    return {
      switchRules: [] as SwitchRuleItem[],
      enableDefaultOutput: true
    }
  }

  getDefaultOutputDataType(): DataType {
    return DataType.ANY
  }

  getDefaultAnchor(): ExtendedAnchorConfig[] {
    const { x, y, width, height, id } = this
    const anchors: ExtendedAnchorConfig[] = [
      {
        x: x - width / 2,
        y: y,
        id: `${id}_input`,
        type: 'input' as const,
        name: '输入'
      }
    ]

    const switchRules = this.properties.switchRules as SwitchRuleItem[]
    const enabledRules = this.getEnabledRules(switchRules)

    const outputCount = enabledRules.length
    const hasDefault = this.properties.enableDefaultOutput !== false
    const totalOutputs = outputCount + (hasDefault ? 1 : 0)

    if (totalOutputs === 0) {
      return anchors
    }

    const outputAnchors: ExtendedAnchorConfig[] = []
    let outputIndex = 0

    for (const rule of enabledRules) {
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

    if (hasDefault) {
      const yPos = this.calculateAnchorY(y, height, outputIndex, totalOutputs)
      outputAnchors.push({
        x: x + width / 2,
        y: yPos,
        id: `${id}_output_default`,
        type: 'output' as const,
        name: '默认'
      })
    }

    return [...anchors, ...outputAnchors]
  }

  private getEnabledRules(rules: SwitchRuleItem[]): SwitchRuleItem[] {
    const result: SwitchRuleItem[] = []
    for (const rule of rules) {
      if (!rule.enabled) continue
      if (isSwitchRule(rule)) {
        result.push(rule)
      } else if (isSwitchConditionGroup(rule)) {
        result.push(rule)
      }
    }
    return result
  }

  private getRuleLabel(rule: SwitchRuleItem): string {
    if (isSwitchRule(rule)) {
      return rule.label || '条件'
    }
    if (isSwitchConditionGroup(rule)) {
      return `组(${rule.rules.length})`
    }
    return '条件'
  }

  private calculateAnchorY(
    centerY: number,
    height: number,
    index: number,
    total: number
  ): number {
    if (total === 1) {
      return centerY
    }
    const spacing = height / (total + 1)
    return centerY - height / 2 + spacing * (index + 1)
  }

  getAnchorStyle(anchorInfo?: Point | any): Record<string, any> {
    const anchor = anchorInfo as any
    const baseStyle = {
      r: 6,
      fill: '#fff',
      strokeWidth: 2,
      hover: {
        r: 8,
        fillOpacity: 0.5,
        strokeWidth: 2
      }
    }

    if (anchor && anchor.id && anchor.id.includes('_output_default')) {
      return {
        ...baseStyle,
        stroke: '#8c8c8c',
        fill: '#fafafa',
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
        fill: '#e6f7ff',
        hover: {
          ...baseStyle.hover,
          fill: '#1890ff',
          stroke: '#096dd9'
        }
      }
    }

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

  initNodeData(data: any) {
    super.initNodeData(data)
    this.setNodeCategory('logic')
  }
}

class SwitchLogicNodeView extends RectNode {
  getAnchorShape(anchorData: any) {
    const { x, y, id, name } = anchorData

    if (id && id.includes('_output_default')) {
      return h('g', {}, [
        h('circle', {
          cx: x,
          cy: y,
          r: 6,
          fill: '#fafafa',
          stroke: '#8c8c8c',
          strokeWidth: 2
        }),
        h(
          'text',
          {
            x: x + 12,
            y: y + 4,
            fontSize: 10,
            fill: '#8c8c8c'
          },
          ['默认']
        )
      ])
    }

    if (id && id.includes('_output_')) {
      const displayLabel = this.truncateLabel(name || '条件', 6)
      return h('g', {}, [
        h('circle', {
          cx: x,
          cy: y,
          r: 6,
          fill: '#e6f7ff',
          stroke: '#1890ff',
          strokeWidth: 2
        }),
        h(
          'text',
          {
            x: x + 12,
            y: y + 4,
            fontSize: 10,
            fill: '#1890ff'
          },
          [displayLabel]
        )
      ])
    }

    return null
  }

  private truncateLabel(label: string, maxLength: number): string {
    if (label.length <= maxLength) {
      return label
    }
    return label.substring(0, maxLength) + '...'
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

class DelayLogicNodeModel extends BaseNodeModel {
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
  view: RectNode,
  model: DelayLogicNodeModel,
  category: 'logic',
  description: '延迟节点',
  outputDataType: DataType.ANY
})

export { ConditionLogicNodeModel, ConditionLogicNodeView, SwitchLogicNodeModel, SwitchLogicNodeView, DelayLogicNodeModel }
