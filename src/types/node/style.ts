import type { Component } from 'vue'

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
    fill: '#f6ffed',
    stroke: '#52c41a',
    iconColor: '#52c41a',
    headerBg: '#d9f7be',
    shadow: '0 2px 8px rgba(82, 196, 26, 0.15)',
    hoverShadow: '0 4px 16px rgba(82, 196, 26, 0.25)'
  },
  end: {
    fill: '#fff1f0',
    stroke: '#ff4d4f',
    iconColor: '#ff4d4f',
    headerBg: '#ffccc7',
    shadow: '0 2px 8px rgba(255, 77, 79, 0.15)',
    hoverShadow: '0 4px 16px rgba(255, 77, 79, 0.25)'
  },
  output: {
    fill: '#e6f7ff',
    stroke: '#1890ff',
    iconColor: '#1890ff',
    headerBg: '#bae7ff',
    shadow: '0 2px 8px rgba(24, 144, 255, 0.15)',
    hoverShadow: '0 4px 16px rgba(24, 144, 255, 0.25)'
  },
  logic: {
    fill: '#fff7e6',
    stroke: '#fa8c16',
    iconColor: '#fa8c16',
    headerBg: '#ffe7ba',
    shadow: '0 2px 8px rgba(250, 140, 22, 0.15)',
    hoverShadow: '0 4px 16px rgba(250, 140, 22, 0.25)'
  },
  custom: {
    fill: '#fafafa',
    stroke: '#8c8c8c',
    iconColor: '#8c8c8c',
    headerBg: '#f0f0f0',
    shadow: '0 2px 8px rgba(140, 140, 140, 0.15)',
    hoverShadow: '0 4px 16px rgba(140, 140, 140, 0.25)'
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
