<script setup lang="ts">
  import LogicFlow from '@logicflow/core'
  import { storeToRefs } from 'pinia'
  import FlowEditor from '@/components/FlowEditor.vue'
  import NodeConfig from '@/components/NodeConfig.vue'
  import InputVariablesDialog from '@/components/InputVariablesDialog.vue'
  import type { InputVariable } from '@/types/model/node'
  import { useFlowExecutor, type LogicFlowInstance } from '@/composables/useFlowExecutor'
  import { useFlowStore } from '@/stores/flow'
  import { useLogStore } from '@/stores/log'
  import { Toaster } from 'vue-sonner'
  import 'vue-sonner/style.css'

  const flowStore = useFlowStore()
  const logStore = useLogStore()

  const lf = ref<LogicFlowInstance | null>(null)
  const showInputVariablesDialog = ref(false)
  const currentInputVariables = ref<InputVariable[]>([])
  const { info, error, warning } = logStore
  const { selectedNode } = storeToRefs(flowStore)
  const { selectNode, setLfInstance } = flowStore

  const flowExecutor = useFlowExecutor({
    lf: lf,
    nodeDelay: 500,
    animationDuration: 300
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

    // 检查是否有开始节点配置了输入变量
    if (lf.value) {
      const graphData = lf.value.getGraphData() as any
      const startNode = graphData.nodes?.find((n: any) => n.type === 'start-node')

      if (startNode && startNode.properties?.inputVariables && startNode.properties.inputVariables.length > 0) {
        // 显示输入变量弹窗
        currentInputVariables.value = JSON.parse(JSON.stringify(startNode.properties.inputVariables))
        showInputVariablesDialog.value = true
        return
      }
    }

    // 没有输入变量，直接执行
    await executeFlowDirectly()
  }

  const executeFlowDirectly = async () => {
    const result = await flowExecutor.executeFlow()

    if (!result.success) {
      error(`流程执行失败: ${result.error}`)
    }
  }

  const handleInputVariablesConfirm = async (variables: InputVariable[]) => {
    showInputVariablesDialog.value = false

    // 更新开始节点的输入变量值（用于流程执行）
    if (lf.value) {
      const graphData = lf.value.getGraphData() as any
      const startNode = graphData.nodes?.find((n: any) => n.type === 'start-node')

      if (startNode) {
        lf.value.setProperties(startNode.id, {
          ...startNode.properties,
          inputVariables: variables
        })
      }
    }

    // 执行流程
    await executeFlowDirectly()
  }

  const handleInputVariablesCancel = () => {
    showInputVariablesDialog.value = false
  }

  const handleNodeUpdate = (updatedNode: any) => {
    selectNode(updatedNode)
  }

  const handleConfigClose = () => {
    selectNode(null)
    lf.value?.clearSelectElements()
  }
</script>

<template>
  <div class="w-screen h-screen flex flex-col overflow-hidden">
    <FlowEditor @node-select="handleNodeSelect" @flow-save="handleFlowSave" @flow-load="handleFlowLoad" @flow-run="handleFlowRun" @lf-ready="handleLfReady" />

    <NodeConfig
      :open="!!selectedNode"
      :node="selectedNode"
      :lf="lf as any"
      @close="handleConfigClose"
      @update="handleNodeUpdate"
    />

    <InputVariablesDialog
      :open="showInputVariablesDialog"
      :variables="currentInputVariables"
      @update:open="showInputVariablesDialog = $event"
      @confirm="handleInputVariablesConfirm"
      @cancel="handleInputVariablesCancel"
    />

    <Toaster position="top-center" />
  </div>
</template>

<style scoped></style>
