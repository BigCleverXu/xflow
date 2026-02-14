<script setup lang="ts">
  import LogicFlow from '@logicflow/core'
  import { storeToRefs } from 'pinia'
  import FlowEditor from '@/components/FlowEditor.vue'
  import NodeConfig from '@/components/NodeConfig.vue'
  import { useFlowExecutor, type LogicFlowInstance } from '@/composables/useFlowExecutor'
  import { useFlowStore } from '@/stores/flow'
  import { useLogStore } from '@/stores/log'
  import { Toaster } from 'vue-sonner'
  import 'vue-sonner/style.css'

  const flowStore = useFlowStore()
  const logStore = useLogStore()

  const lf = ref<LogicFlowInstance | null>(null)
  const { info, error, warning } = logStore
  const { selectedNode } = storeToRefs(flowStore)
  const { selectNode, setLfInstance } = flowStore

  const flowExecutor = useFlowExecutor({
    lf: lf,
    nodeDelay: 500,
    animationDuration: 300
  })

  const getNodeText = (node: any): string => {
    if (!node) return ''
    const text = node.text
    return typeof text === 'string' ? text : text?.value || ''
  }

  const setNodeText = (node: any, value: string) => {
    if (!node) return
    if (typeof node.text === 'string') {
      node.text = {
        value,
        x: 0,
        y: 0,
        editable: true
      }
    } else if (node.text && typeof node.text === 'object') {
      node.text.value = value
    } else {
      node.text = {
        value,
        x: 0,
        y: 0,
        editable: true
      }
    }
  }

  const selectedNodeText = computed({
    get: () => getNodeText(selectedNode.value),
    set: (value: string) => setNodeText(selectedNode.value, value)
  })

  const handleNodeSelect = (node: any) => {
    selectNode(node)
  }

  const handleLfReady = (lfInstance: LogicFlow) => {
    lf.value = lfInstance as unknown as LogicFlowInstance
    setLfInstance(lfInstance)
  }

  const handleFlowSave = (data: any) => {
    localStorage.setItem('flowData', JSON.stringify(data))
    alert('流程已保存')
  }

  const handleFlowLoad = (callback: (data: any) => void) => {
    const savedData = localStorage.getItem('flowData')
    callback(savedData ? JSON.parse(savedData) : null)
  }

  const handleFlowRun = async () => {
    if (flowExecutor.isRunning.value) {
      warning('流程正在执行中，请等待完成')
      return
    }

    info('流程执行开始')
    const result = await flowExecutor.executeFlow()

    if (result.success) {
      info(`流程执行完成，共执行 ${result.executedNodes.length} 个节点`)
    } else {
      error(`流程执行失败: ${result.error}`)
    }
  }

  const handleNodeUpdate = (updatedNode: any) => {
    selectNode(updatedNode)
  }
</script>

<template>
  <div class="w-screen h-screen flex flex-col overflow-hidden">
    <FlowEditor @node-select="handleNodeSelect" @flow-save="handleFlowSave" @flow-load="handleFlowLoad" @flow-run="handleFlowRun" @lf-ready="handleLfReady" />

    <div v-if="selectedNode" class="fixed right-5 top-5 w-80 bg-white rounded-lg shadow-lg z-50">
      <NodeConfig :node="selectedNode" :lf="lf as any" @close="selectNode(null)" @update="handleNodeUpdate" />
    </div>

    <Toaster position="top-center" />
  </div>
</template>

<style scoped></style>
