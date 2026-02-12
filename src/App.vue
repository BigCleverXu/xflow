<script setup lang="ts">
  import LogicFlow from '@logicflow/core'
  import FlowEditor from '@/components/FlowEditor.vue'

  const lf = ref<LogicFlow | null>(null)
  const isRunning = ref(false)
  const executionLog = ref<string[]>([])
  const selectedNode = ref<any>(null)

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
        executionLog.value.push(`[${new Date().toLocaleTimeString()}] 输入节点 ${nodeData.text}: ${outputData}`)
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
        executionLog.value.push(`[${new Date().toLocaleTimeString()}] 处理节点 ${nodeData.text}: ${operation} -> ${outputData}`)
        break
      case 'output':
        executionLog.value.push(`[${new Date().toLocaleTimeString()}] 输出节点 ${nodeData.text}: ${outputData}`)
        break
      case 'condition':
        const condition = nodeData.properties?.condition || 'true'
        const result = eval(condition.replace(/\$\{data\}/g, JSON.stringify(outputData)))
        executionLog.value.push(`[${new Date().toLocaleTimeString()}] 条件节点 ${nodeData.text}: ${condition} -> ${result}`)
        outputData = result
        break
    }

    nodeData.properties = nodeData.properties || {}
    nodeData.properties.data = outputData

    if (lf.value) {
      lf.value.setNodeDataById(node.id, nodeData)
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
  <div class="app-container">
    <FlowEditor @node-select="handleNodeSelect" @flow-save="handleFlowSave" @flow-load="handleFlowLoad" @flow-run="handleFlowRun" @lf-ready="handleLfReady" />

    <div class="property-panel" v-if="selectedNode">
      <div class="panel-header">
        <h3>节点属性</h3>
        <button @click="selectedNode = null" class="close-btn">×</button>
      </div>
      <div class="panel-content">
        <div class="form-group">
          <label>节点名称</label>
          <input v-model="selectedNode.text" type="text" @input="lf?.setNodeDataById(selectedNode.id, selectedNode)" />
        </div>
        <div class="form-group" v-if="selectedNode.type === 'input' || selectedNode.type === 'process'">
          <label>输入数据</label>
          <input v-model="selectedNode.properties.data" type="text" @input="lf?.setNodeDataById(selectedNode.id, selectedNode)" />
        </div>
        <div class="form-group" v-if="selectedNode.type === 'process'">
          <label>处理操作</label>
          <select v-model="selectedNode.properties.operation" @change="lf?.setNodeDataById(selectedNode.id, selectedNode)">
            <option value="identity">无操作</option>
            <option value="uppercase">转大写</option>
            <option value="lowercase">转小写</option>
            <option value="reverse">反转</option>
            <option value="length">计算长度</option>
          </select>
        </div>
        <div class="form-group" v-if="selectedNode.type === 'condition'">
          <label>条件表达式 (使用 ${data} 引用数据)</label>
          <input v-model="selectedNode.properties.condition" type="text" placeholder='${data} === "hello"' @input="lf?.setNodeDataById(selectedNode.id, selectedNode)" />
        </div>
      </div>
    </div>

    <div class="execution-panel">
      <div class="panel-header">
        <h3>执行日志</h3>
        <button @click="handleClearLog" class="clear-btn">清空</button>
      </div>
      <div class="panel-content">
        <div v-if="isRunning" class="running-indicator">正在执行...</div>
        <div class="log-container">
          <div v-for="(log, index) in executionLog" :key="index" class="log-item">{{ log }}</div>
          <div v-if="executionLog.length === 0" class="empty-log">暂无日志</div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
  .app-container {
    width: 100vw;
    height: 100vh;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .property-panel {
    position: fixed;
    right: 20px;
    top: 20px;
    width: 300px;
    background: white;
    border-radius: 8px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.15);
    z-index: 1000;
  }

  .execution-panel {
    position: fixed;
    right: 20px;
    bottom: 20px;
    width: 400px;
    height: 300px;
    background: white;
    border-radius: 8px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.15);
    z-index: 1000;
    display: flex;
    flex-direction: column;
  }

  .panel-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px 16px;
    border-bottom: 1px solid #e8e8e8;
    background: #fafafa;
    border-radius: 8px 8px 0 0;
  }

  .panel-header h3 {
    margin: 0;
    font-size: 14px;
    font-weight: 600;
    color: #333;
  }

  .close-btn {
    background: none;
    border: none;
    font-size: 24px;
    cursor: pointer;
    color: #999;
    padding: 0;
    width: 24px;
    height: 24px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .close-btn:hover {
    color: #333;
  }

  .clear-btn {
    background: #fff;
    border: 1px solid #d9d9d9;
    padding: 4px 12px;
    border-radius: 4px;
    cursor: pointer;
    font-size: 12px;
    color: #666;
  }

  .clear-btn:hover {
    color: #1890ff;
    border-color: #1890ff;
  }

  .panel-content {
    padding: 16px;
    overflow-y: auto;
  }

  .form-group {
    margin-bottom: 16px;
  }

  .form-group label {
    display: block;
    margin-bottom: 8px;
    font-size: 13px;
    color: #666;
    font-weight: 500;
  }

  .form-group input,
  .form-group select {
    width: 100%;
    padding: 8px 12px;
    border: 1px solid #d9d9d9;
    border-radius: 4px;
    font-size: 13px;
    box-sizing: border-box;
  }

  .form-group input:focus,
  .form-group select:focus {
    outline: none;
    border-color: #1890ff;
    box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.2);
  }

  .running-indicator {
    text-align: center;
    padding: 12px;
    background: #e6f7ff;
    color: #1890ff;
    border-radius: 4px;
    margin-bottom: 12px;
    font-size: 13px;
  }

  .log-container {
    flex: 1;
    overflow-y: auto;
    max-height: 220px;
  }

  .log-item {
    padding: 8px 0;
    font-size: 12px;
    color: #333;
    border-bottom: 1px solid #f0f0f0;
    font-family: 'Courier New', monospace;
  }

  .log-item:last-child {
    border-bottom: none;
  }

  .empty-log {
    text-align: center;
    color: #999;
    padding: 20px;
    font-size: 13px;
  }

  @media (max-width: 768px) {
    .property-panel {
      width: 250px;
      right: 10px;
      top: 10px;
    }

    .execution-panel {
      width: 300px;
      height: 200px;
      right: 10px;
      bottom: 10px;
    }
  }
</style>
