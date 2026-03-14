import { NODE_COLORS, SHADOWS } from '@/config/colors'

export type NodeStyleCategory = 'start' | 'end' | 'http' | 'flow' | 'data'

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
    hoverShadow: SHADOWS.medium,
  },
  end: {
    ...NODE_COLORS.end,
    shadow: SHADOWS.small,
    hoverShadow: SHADOWS.medium,
  },
  http: {
    ...NODE_COLORS.output,
    shadow: SHADOWS.small,
    hoverShadow: SHADOWS.medium,
  },
  flow: {
    ...NODE_COLORS.logic,
    shadow: SHADOWS.small,
    hoverShadow: SHADOWS.medium,
  },
  data: {
    fill: '#f9f0ff',
    stroke: '#722ed1',
    iconColor: '#722ed1',
    headerBg: '#efdbff',
    shadow: SHADOWS.small,
    hoverShadow: SHADOWS.medium,
  },
}
