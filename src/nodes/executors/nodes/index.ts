import { executeStartNode } from './startNode'
import { executeEndNode } from './endNode'
import { executeHttpNode } from './httpNode'
import { executeConditionNode } from './conditionNode'
import { executeSwitchNode } from './switchNode'
import { executeDelayNode } from './delayNode'
import type { NodeExecutor } from '@/types/executor'

export { executeStartNode } from './startNode'
export { executeEndNode } from './endNode'
export { executeHttpNode } from './httpNode'
export { executeConditionNode } from './conditionNode'
export { executeSwitchNode } from './switchNode'
export { executeDelayNode } from './delayNode'

export const nodeExecutorList: Array<{
  type: string
  executor: NodeExecutor
  description: string
}> = [
  { type: 'start-node', executor: executeStartNode, description: '开始节点' },
  { type: 'end-node', executor: executeEndNode, description: '结束节点' },
  { type: 'http-node', executor: executeHttpNode, description: 'HTTP请求节点' },
  {
    type: 'condition-node',
    executor: executeConditionNode,
    description: '条件判断节点',
  },
  { type: 'switch-node', executor: executeSwitchNode, description: '开关节点' },
  { type: 'delay-node', executor: executeDelayNode, description: '延迟节点' },
]
