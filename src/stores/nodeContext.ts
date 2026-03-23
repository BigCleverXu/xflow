/**
 * NodeContext Store - 解决 Prop Drilling 问题
 *
 * 使用模式：
 *
 * 1. 在顶层组件中设置上下文（如 NodeConfig.vue）：
 *
 * ```typescript
 * import { useNodeContextStore } from '@/stores/nodeContext'
 *
 * const nodeContextStore = useNodeContextStore()
 *
 * // 在组件加载时设置
 * nodeContextStore.setContext(props.lf, props.node?.id || '')
 *
 * // 在组件卸载时清理
 * onUnmounted(() => {
 *   nodeContextStore.clearContext()
 * })
 * ```
 *
 * 2. 在深层子组件中直接使用（如 InputFieldSelector.vue）：
 *
 * ```typescript
 * import { useNodeContextStore } from '@/stores/nodeContext'
 *
 * const nodeContextStore = useNodeContextStore()
 *
 * // 直接访问
 * const { lf, nodeId } = storeToRefs(nodeContextStore)
 * // 或在 setup 中直接使用
 * // lf.value 和 nodeId.value
 * ```
 *
 * 对比传统的 provide/inject：
 * - provide/inject 只能在有父子关系的组件间传递
 * - Pinia store 可以在任意组件间共享，不受组件层级限制
 */

import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { LogicFlow } from '@logicflow/core'

export const useNodeContextStore = defineStore('nodeContext', () => {
  const lf = ref<LogicFlow | null>(null)
  const nodeId = ref<string>('')

  const setContext = (newLf: LogicFlow, newNodeId: string) => {
    lf.value = newLf
    nodeId.value = newNodeId
  }

  const clearContext = () => {
    lf.value = null
    nodeId.value = ''
  }

  return {
    lf,
    nodeId,
    setContext,
    clearContext,
  }
})
