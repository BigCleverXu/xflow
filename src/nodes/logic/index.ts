/*
 * @Author: xyj
 * @Date: 2026-02-16 11:09:28
 * @LastEditors: xyj
 * @LastEditTime: 2026-02-16 11:23:39
 * @Description: 文件说明
 */
import { RectNode, RectNodeModel, h, type Point } from '@logicflow/core'
import { BaseNodeModel } from '../base/BaseNodeModel'
import type { ExtendedAnchorConfig } from '../base/BaseModel'
import { nodeRegistry } from '../registry'
import { DataType } from '@/types/model/node'

class ConditionLogicNodeModel extends BaseNodeModel {
  getDefaultText(): string {
    return '条件判断'
  }

  getDefaultProperties(): Record<string, any> {
    return {
      condition: 'msg.payload',
      output: 'boolean'
    }
  }

  getDefaultOutputDataType(): DataType {
    return DataType.BOOLEAN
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
      return h(
        'g',
        {},
        [
          h('circle', {
            cx: x,
            cy: y,
            r: 6,
            fill: '#f6ffed',
            stroke: '#52c41a',
            strokeWidth: 2
          }),
          h('text', {
            x: x + 12,
            y: y + 4,
            fontSize: 11,
            fill: '#52c41a',
            fontWeight: 'bold'
          }, ['T'])
        ]
      )
    }
    
    if (id && id.includes('_output_false')) {
      return h(
        'g',
        {},
        [
          h('circle', {
            cx: x,
            cy: y,
            r: 6,
            fill: '#fff1f0',
            stroke: '#ff4d4f',
            strokeWidth: 2
          }),
          h('text', {
            x: x + 12,
            y: y + 4,
            fontSize: 11,
            fill: '#ff4d4f',
            fontWeight: 'bold'
          }, ['F'])
        ]
      )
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
  outputDataType: DataType.BOOLEAN
})

class SwitchLogicNodeModel extends BaseNodeModel {
  getDefaultText(): string {
    return '开关'
  }

  getDefaultProperties(): Record<string, any> {
    return {
      property: 'payload',
      cases: '{}'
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
  type: 'switch-logic',
  view: RectNode,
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

export { ConditionLogicNodeModel, ConditionLogicNodeView, SwitchLogicNodeModel, DelayLogicNodeModel }
