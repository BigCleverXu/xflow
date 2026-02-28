import type { Component } from 'vue'
import { 
  Play, 
  Square, 
  Globe, 
  GitBranch, 
  GitFork, 
  Clock,
  CircleDot,
  Cog,
  Zap
} from 'lucide-vue-next'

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

export const NodeIconMap: Record<NodeIconName, NodeIconConfig> = {
  'play': { icon: Play, name: '开始' },
  'square': { icon: Square, name: '结束' },
  'globe': { icon: Globe, name: 'HTTP请求' },
  'git-branch': { icon: GitBranch, name: '条件判断' },
  'git-fork': { icon: GitFork, name: '开关' },
  'clock': { icon: Clock, name: '延迟' },
  'circle-dot': { icon: CircleDot, name: '节点' },
  'cog': { icon: Cog, name: '配置' },
  'zap': { icon: Zap, name: '执行' }
}

export const NodeTypeIconMap: Record<string, NodeIconName> = {
  'start-node': 'play',
  'end-node': 'square',
  'http-request': 'globe',
  'condition-logic': 'git-branch',
  'switch-logic': 'git-fork',
  'delay-logic': 'clock'
}

export function getNodeIcon(nodeType: string): Component {
  const iconName = NodeTypeIconMap[nodeType] || 'circle-dot'
  return NodeIconMap[iconName].icon
}

export function getNodeIconName(nodeType: string): string {
  const iconName = NodeTypeIconMap[nodeType] || 'circle-dot'
  return NodeIconMap[iconName].name
}
