<script setup lang="ts">
  import LogicFlow from '@logicflow/core'
  import FlowEditor from '@/components/FlowEditor.vue'

  const lf = ref<LogicFlow | null>(null)
  const isRunning = ref(false)
  const executionLog = ref<string[]>([])
  const selectedNode = ref<any>(null)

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
    selectedNode.value = node
  }

  const handleLfReady = (lfInstance: LogicFlow) => {
    lf.value = lfInstance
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
    if (!lf.value) return
    isRunning.value = true
    executionLog.value = []

    const graphData = lf.value.getGraphData() as any
    const nodes = graphData.nodes || []
    const edges = graphData.edges || []

    const nodeMap = new Map()
    nodes.forEach((node: any) => {
      nodeMap.set(node.id, { ...node, processed: false })
    })

    const edgeMap = new Map()
    edges.forEach((edge: any) => {
      if (!edgeMap.has(edge.sourceNodeId)) {
        edgeMap.set(edge.sourceNodeId, [])
      }
      edgeMap.get(edge.sourceNodeId).push(edge.targetNodeId)
    })

    const inputNodes = nodes.filter((node: any) => !edges.some((edge: any) => edge.targetNodeId === node.id))

    for (const inputNode of inputNodes) {
      await executeNode(inputNode, nodeMap, edgeMap)
    }

    isRunning.value = false
  }

  const executeNode = async (node: any, nodeMap: Map<string, any>, edgeMap: Map<string, string[]>) => {
    if (nodeMap.get(node.id)?.processed) return

    const nodeData = nodeMap.get(node.id)
    nodeData.processed = true

    let outputData = nodeData.properties?.data || ''

    switch (nodeData.type) {
      case 'input':
        executionLog.value.push(`[${new Date().toLocaleTimeString()}] 输入节点 ${getNodeText(nodeData)}: ${outputData}`)
        break
      case 'process':
        const operation = nodeData.properties?.operation || 'identity'
        switch (operation) {
          case 'uppercase':
            outputData = String(outputData).toUpperCase()
            break
          case 'lowercase':
            outputData = String(outputData).toLowerCase()
            break
          case 'reverse':
            outputData = String(outputData).split('').reverse().join('')
            break
          case 'length':
            outputData = String(outputData).length.toString()
            break
          default:
            break
        }
        executionLog.value.push(`[${new Date().toLocaleTimeString()}] 处理节点 ${getNodeText(nodeData)}: ${operation} -> ${outputData}`)
        break
      case 'output':
        executionLog.value.push(`[${new Date().toLocaleTimeString()}] 输出节点 ${getNodeText(nodeData)}: ${outputData}`)
        break
      case 'condition':
        const condition = nodeData.properties?.condition || 'true'
        const result = eval(condition.replace(/\$\{data\}/g, JSON.stringify(outputData)))
        executionLog.value.push(`[${new Date().toLocaleTimeString()}] 条件节点 ${getNodeText(nodeData)}: ${condition} -> ${result}`)
        outputData = result
        break
    }

    nodeData.properties = nodeData.properties || {}
    nodeData.properties.data = outputData

    if (lf.value) {
      lf.value.setProperties(nodeData.id, nodeData.properties)
      if (nodeData.text) {
        lf.value.updateText(nodeData.id, typeof nodeData.text === 'string' ? nodeData.text : nodeData.text.value)
      }
    }

    const nextNodeIds = edgeMap.get(node.id) || []
    for (const nextNodeId of nextNodeIds) {
      const nextNode = nodeMap.get(nextNodeId)
      if (nextNode && !nextNode.processed) {
        await new Promise(resolve => setTimeout(resolve, 500))
        await executeNode(nextNode, nodeMap, edgeMap)
      }
    }
  }

  const handleClearLog = () => {
    executionLog.value = []
  }
</script>

<template>
  <div class="w-screen h-screen flex flex-col overflow-hidden">
    <FlowEditor @node-select="handleNodeSelect" @flow-save="handleFlowSave" @flow-load="handleFlowLoad" @flow-run="handleFlowRun" @lf-ready="handleLfReady" />

    <div v-if="selectedNode" class="fixed right-5 top-5 w-72 bg-white rounded-lg shadow-lg z-50">
      <div class="flex justify-between items-center p-3 border-b border-gray-200 bg-gray-50 rounded-t-lg">
        <h3 class="m-0 text-sm font-semibold text-gray-800">节点属性</h3>
        <button @click="selectedNode = null" class="bg-transparent border-0 text-2xl cursor-pointer text-gray-400 p-0 w-6 h-6 flex items-center justify-center hover:text-gray-800">×</button>
      </div>
      <div class="p-4 overflow-y-auto">
        <div class="mb-4">
          <label class="block mb-2 text-sm font-medium text-gray-600">节点名称</label>
          <input v-model="selectedNodeText" type="text" @input="selectedNode && lf?.updateText(selectedNode.id, selectedNodeText)" class="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
        </div>
        <div v-if="selectedNode.type === 'input' || selectedNode.type === 'process'" class="mb-4">
          <label class="block mb-2 text-sm font-medium text-gray-600">输入数据</label>
          <input v-model="selectedNode.properties.data" type="text" @input="selectedNode && lf?.setProperties(selectedNode.id, selectedNode.properties)" class="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
        </div>
        <div v-if="selectedNode.type === 'process'" class="mb-4">
          <label class="block mb-2 text-sm font-medium text-gray-600">处理操作</label>
          <select v-model="selectedNode.properties.operation" @change="selectedNode && lf?.setProperties(selectedNode.id, selectedNode.properties)" class="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
            <option value="identity">无操作</option>
            <option value="uppercase">转大写</option>
            <option value="lowercase">转小写</option>
            <option value="reverse">反转</option>
            <option value="length">计算长度</option>
          </select>
        </div>
        <div v-if="selectedNode.type === 'condition'" class="mb-4">
          <label class="block mb-2 text-sm font-medium text-gray-600">条件表达式 (使用 ${data} 引用数据)</label>
          <input
            v-model="selectedNode.properties.condition"
            type="text"
            placeholder='${data} === "hello"'
            @input="selectedNode && lf?.setProperties(selectedNode.id, selectedNode.properties)"
            class="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
      </div>
    </div>

    <div class="fixed right-5 bottom-5 w-96 h-72 bg-white rounded-lg shadow-lg z-50 flex flex-col">
      <div class="flex justify-between items-center p-3 border-b border-gray-200 bg-gray-50 rounded-t-lg">
        <h3 class="m-0 text-sm font-semibold text-gray-800">执行日志</h3>
        <button @click="handleClearLog" class="bg-white border border-gray-300 px-3 py-1 rounded text-xs text-gray-600 hover:text-blue-600 hover:border-blue-500">清空</button>
      </div>
      <div class="p-4 overflow-y-auto">
        <div v-if="isRunning" class="text-center p-3 bg-blue-50 text-blue-600 rounded mb-3 text-sm">正在执行...</div>
        <div class="flex-1 overflow-y-auto max-h-56">
          <div v-for="(log, index) in executionLog" :key="index" class="py-2 text-xs text-gray-800 border-b border-gray-100 font-mono">{{ log }}</div>
          <div v-if="executionLog.length === 0" class="text-center text-gray-400 py-5 text-sm">暂无日志</div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
  /* 移除scoped样式，使用Tailwind CSS工具类 */
</style>
