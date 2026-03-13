import { h, type Point } from '@logicflow/core'
import { BaseHtmlNodeModel } from '@/nodes/base/BaseHtmlNodeModel'
import { nodeRegistry } from '@/nodes/registry'
import {
  DataType,
  SwitchRuleItem,
  isSwitchRule,
  isSwitchConditionGroup,
} from '@/types/model/node'
import { ConditionNodeView, SwitchNodeView, DelayNodeView } from './views'
import { NODE_COLORS } from '@/config/colors'
import { NODE_TYPE_CATEGORIES } from '@/config/nodeTypes'

class ConditionNodeModel extends BaseHtmlNodeModel {
  getDefaultText(): string {
    return '条件判断'
  }

  getDefaultProperties(): Record<string, any> {
    return {
      conditionRules: [],
    }
  }

  getDefaultOutputDataType(): DataType {
    return DataType.ANY
  }

  getDefaultAnchor() {
    const { x, y, id } = this
    const fixedWidth = this.getDefaultWidth()
    const anchorYOffset = 28

    return [
      {
        x: x - fixedWidth / 2,
        y: y,
        id: `${id}_input`,
        type: 'input' as const,
        name: '输入',
      },
      {
        x: x + fixedWidth / 2,
        y: y - anchorYOffset,
        id: `${id}_output_true`,
        type: 'output' as const,
        name: 'true',
      },
      {
        x: x + fixedWidth / 2,
        y: y + anchorYOffset,
        id: `${id}_output_false`,
        type: 'output' as const,
        name: 'false',
      },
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
        strokeWidth: 2,
      },
    }

    if (anchor && anchor.id && anchor.id.includes('_output_true')) {
      return {
        ...baseStyle,
        stroke: NODE_COLORS.logic.stroke,
        hover: {
          ...baseStyle.hover,
          fill: NODE_COLORS.logic.fill,
          stroke: NODE_COLORS.logic.stroke,
        },
      }
    }

    if (anchor && anchor.id && anchor.id.includes('_output_false')) {
      return {
        ...baseStyle,
        stroke: NODE_COLORS.end.stroke,
        hover: {
          ...baseStyle.hover,
          fill: NODE_COLORS.end.fill,
          stroke: NODE_COLORS.end.stroke,
        },
      }
    }

    return {
      ...baseStyle,
      stroke: NODE_COLORS.logic.stroke,
      hover: {
        ...baseStyle.hover,
        fill: NODE_COLORS.logic.fill,
        stroke: NODE_COLORS.logic.stroke,
      },
    }
  }

  initNodeData(data: any) {
    super.initNodeData(data)
    this.setNodeCategory('flow')
  }
}

nodeRegistry.registerNode({
  type: 'condition-node',
  view: ConditionNodeView,
  model: ConditionNodeModel,
  category: NODE_TYPE_CATEGORIES['condition-node'],
  description: '条件判断节点',
  outputDataType: DataType.ANY,
})

class SwitchNodeModel extends BaseHtmlNodeModel {
  private static readonly HEADER_HEIGHT = 36
  private static readonly RULE_ITEM_HEIGHT = 20
  private static readonly RULE_ITEM_GAP = 2
  private static readonly CONTENT_PADDING_TOP = 8
  private static readonly BOTTOM_MARGIN_FOR_DEFAULT = 12
  private static readonly EXTRA_MARGIN = 48

  private _preSwitchRulesLength: number = 0
  private edgeUpdateRafId: number | null = null
  private _anchorsReady: boolean = false

  getDefaultText(): string {
    return '开关'
  }

  getDefaultProperties(): Record<string, any> {
    return {
      switchRules: [] as SwitchRuleItem[],
    }
  }

  getDefaultOutputDataType(): DataType {
    return DataType.ANY
  }

  setAttributes() {
    super.setAttributes()
    this._preSwitchRulesLength = (
      this.properties.switchRules as SwitchRuleItem[]
    ).length
  }

  private calculateExpectedHeight(ruleCount: number): number {
    const HEADER_HEIGHT = SwitchNodeModel.HEADER_HEIGHT
    const RULE_ITEM_HEIGHT = SwitchNodeModel.RULE_ITEM_HEIGHT
    const RULE_ITEM_GAP = SwitchNodeModel.RULE_ITEM_GAP
    const CONTENT_PADDING_TOP = SwitchNodeModel.CONTENT_PADDING_TOP
    const BOTTOM_MARGIN_FOR_DEFAULT = SwitchNodeModel.BOTTOM_MARGIN_FOR_DEFAULT
    const EXTRA_MARGIN = SwitchNodeModel.EXTRA_MARGIN

    const contentHeight =
      CONTENT_PADDING_TOP +
      ruleCount * (RULE_ITEM_HEIGHT + RULE_ITEM_GAP) +
      RULE_ITEM_HEIGHT +
      BOTTOM_MARGIN_FOR_DEFAULT

    return HEADER_HEIGHT + contentHeight + EXTRA_MARGIN
  }

  onHeightChange(newHeight: number): void {
    const oldHeight = this.height
    if (oldHeight !== newHeight) {
      this.height = newHeight
      if (this.setSavedHeight) {
        this.setSavedHeight(newHeight)
      }
      this.updateConnectedEdges()
    }
  }

  forceUpdateEdges(): void {
    this._anchorsReady = false
    this.updateConnectedEdges()
  }

  private updateConnectedEdges(): void {
    if (this.edgeUpdateRafId !== null) {
      cancelAnimationFrame(this.edgeUpdateRafId)
    }

    this.edgeUpdateRafId = requestAnimationFrame(() => {
      this.edgeUpdateRafId = null
      this._anchorsReady = true

      const allEdges = this.graphModel.edges
      const nodeId = this.id

      allEdges.forEach((edge: any) => {
        if (edge.sourceNodeId === nodeId) {
          const anchorId = edge.sourceAnchorId
          const newAnchor = this.anchors.find((a: any) => a.id === anchorId)
          if (newAnchor) {
            edge.updateStartPoint({ x: newAnchor.x, y: newAnchor.y })
          }
        }
        if (edge.targetNodeId === nodeId) {
          const anchorId = edge.targetAnchorId
          const newAnchor = this.anchors.find((a: any) => a.id === anchorId)
          if (newAnchor) {
            edge.updateEndPoint({ x: newAnchor.x, y: newAnchor.y })
          }
        }
      })
    })
  }

  get anchors() {
    return this.getDefaultAnchor()
  }

  getDefaultAnchor() {
    const { x, y, id } = this
    const fixedWidth = this.getDefaultWidth()
    const HEADER_HEIGHT = SwitchNodeModel.HEADER_HEIGHT
    const RULE_ITEM_HEIGHT = SwitchNodeModel.RULE_ITEM_HEIGHT
    const RULE_ITEM_GAP = SwitchNodeModel.RULE_ITEM_GAP
    const CONTENT_PADDING_TOP = SwitchNodeModel.CONTENT_PADDING_TOP
    const BOTTOM_MARGIN_FOR_DEFAULT = SwitchNodeModel.BOTTOM_MARGIN_FOR_DEFAULT

    const anchors: any[] = [
      {
        x: x - fixedWidth / 2,
        y: y,
        id: `${id}_input`,
        type: 'input' as const,
        name: '输入',
      },
    ]

    const switchRules = this.properties.switchRules as SwitchRuleItem[]
    const outputAnchors: any[] = []

    const expectedHeight = this.calculateExpectedHeight(switchRules.length)
    const contentStartY =
      -expectedHeight / 2 + HEADER_HEIGHT + CONTENT_PADDING_TOP

    for (let i = 0; i < switchRules.length; i++) {
      const rule = switchRules[i]
      const label = this.getRuleLabel(rule)
      const yPos =
        y +
        contentStartY +
        i * (RULE_ITEM_HEIGHT + RULE_ITEM_GAP) +
        RULE_ITEM_HEIGHT / 2 +
        5
      outputAnchors.push({
        x: x + fixedWidth / 2,
        y: yPos,
        id: `${id}_output_${i}`,
        type: 'output' as const,
        name: label,
      })
    }

    const defaultYPos =
      y +
      contentStartY +
      switchRules.length * (RULE_ITEM_HEIGHT + RULE_ITEM_GAP) +
      RULE_ITEM_HEIGHT / 2 +
      BOTTOM_MARGIN_FOR_DEFAULT
    outputAnchors.push({
      x: x + fixedWidth / 2,
      y: defaultYPos,
      id: `${id}_output_default`,
      type: 'output' as const,
      name: '默认',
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

  getAnchorStyle(anchorInfo?: Point | any): Record<string, any> {
    const anchor = anchorInfo as any
    const baseStyle = {
      r: 4,
      fill: '#fff',
      strokeWidth: 2,
      hover: {
        r: 6,
        fillOpacity: 0.5,
        strokeWidth: 2,
      },
    }

    if (anchor && anchor.id && anchor.id.includes('_output_default')) {
      return {
        ...baseStyle,
        stroke: NODE_COLORS.custom.stroke,
        hover: {
          ...baseStyle.hover,
          fill: NODE_COLORS.custom.fill,
          stroke: NODE_COLORS.custom.stroke,
        },
      }
    }

    if (anchor && anchor.id && anchor.id.includes('_output_')) {
      return {
        ...baseStyle,
        stroke: NODE_COLORS.output.stroke,
        hover: {
          ...baseStyle.hover,
          fill: NODE_COLORS.output.fill,
          stroke: NODE_COLORS.output.stroke,
        },
      }
    }

    return {
      ...baseStyle,
      stroke: NODE_COLORS.logic.stroke,
      hover: {
        ...baseStyle.hover,
        fill: NODE_COLORS.logic.fill,
        stroke: NODE_COLORS.logic.stroke,
      },
    }
  }

  initNodeData(data: any) {
    super.initNodeData(data)
    this.setNodeCategory('flow')
  }
}

nodeRegistry.registerNode({
  type: 'switch-node',
  view: SwitchNodeView,
  model: SwitchNodeModel,
  category: NODE_TYPE_CATEGORIES['switch-node'],
  description: '开关节点',
  outputDataType: DataType.ANY,
})

class DelayNodeModel extends BaseHtmlNodeModel {
  getDefaultText(): string {
    return '延迟'
  }

  getDefaultProperties(): Record<string, any> {
    return {
      timeout: 1000,
      units: 'milliseconds',
    }
  }

  getDefaultOutputDataType(): DataType {
    return DataType.ANY
  }

  initNodeData(data: any) {
    super.initNodeData(data)
    this.setNodeCategory('flow')
  }
}

nodeRegistry.registerNode({
  type: 'delay-node',
  view: DelayNodeView,
  model: DelayNodeModel,
  category: NODE_TYPE_CATEGORIES['delay-node'],
  description: '延迟节点',
  outputDataType: DataType.ANY,
})

export { ConditionNodeModel, SwitchNodeModel, DelayNodeModel }
export * from './views'
