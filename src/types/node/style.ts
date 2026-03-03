import type { Component } from 'vue'
import { NODE_COLORS, SHADOWS } from '@/config/colors'

export type NodeStyleCategory = 'start' | 'end' | 'output' | 'logic' | 'custom'

export interface NodeStyleConfigItem {
  fill: string
  stroke: string
  iconColor: string
  headerBg: string
  shadow: string
  hoverShadow: string
}

export const NodeStyleConfig: Record<NodeStyleCategory, NodeStyleConfigItem> = {
  start: {
    ...NODE_COLORS.start,
    shadow: SHADOWS.small,
    hoverShadow: SHADOWS.medium
  },
  end: {
    ...NODE_COLORS.end,
    shadow: SHADOWS.small,
    hoverShadow: SHADOWS.medium
  },
  output: {
    ...NODE_COLORS.output,
    shadow: SHADOWS.small,
    hoverShadow: SHADOWS.medium
  },
  logic: {
    ...NODE_COLORS.logic,
    shadow: SHADOWS.small,
    hoverShadow: SHADOWS.medium
  },
  custom: {
    ...NODE_COLORS.custom,
    shadow: SHADOWS.small,
    hoverShadow: SHADOWS.medium
  }
}

export type NodeIconName = 
  | 'play'
  | 'square'
  | 'globe'
  | 'git-branch'
  | 'git-fork'
  | 'clock'
  | 'circle-dot'
  | 'cog'
  | 'zap'

export interface NodeIconConfig {
  icon: Component
  name: string
}
