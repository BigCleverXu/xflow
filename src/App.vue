<script setup lang="ts">
  import LogicFlow from '@logicflow/core'
  import FlowEditor from '@/components/FlowEditor.vue'
  import NodeConfig from '@/components/NodeConfig.vue'
  import { Button } from '@/components/ui/button'
  import { Input } from '@/components/ui/input'
  import { X, Trash2, Play, Save, Upload, Settings, LogOut, ChevronRight, ChevronDown } from 'lucide-vue-next'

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
      // 基础节点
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

      // 输入节点
      case 'http-input':
        const httpMethod = nodeData.properties?.method || 'GET'
        const httpPath = nodeData.properties?.path || '/api/data'
        executionLog.value.push(`[${new Date().toLocaleTimeString()}] HTTP输入节点 ${getNodeText(nodeData)}: ${httpMethod} ${httpPath}`)
        outputData = { method: httpMethod, path: httpPath, data: outputData }
        break
      case 'mqtt-input':
        const mqttBroker = nodeData.properties?.broker || 'mqtt://localhost:1883'
        const mqttTopic = nodeData.properties?.topic || 'sensors/#'
        executionLog.value.push(`[${new Date().toLocaleTimeString()}] MQTT订阅节点 ${getNodeText(nodeData)}: ${mqttBroker} ${mqttTopic}`)
        outputData = { broker: mqttBroker, topic: mqttTopic, data: outputData }
        break
      case 'inject-input':
        const interval = nodeData.properties?.interval || 1000
        executionLog.value.push(`[${new Date().toLocaleTimeString()}] 定时器节点 ${getNodeText(nodeData)}: 间隔 ${interval}ms`)
        outputData = { interval, timestamp: new Date().toISOString(), data: outputData }
        break

      // 输出节点
      case 'http-request':
        const reqMethod = nodeData.properties?.method || 'GET'
        const reqUrl = nodeData.properties?.url || 'http://localhost:1880/api'
        executionLog.value.push(`[${new Date().toLocaleTimeString()}] HTTP请求节点 ${getNodeText(nodeData)}: ${reqMethod} ${reqUrl}`)
        outputData = { method: reqMethod, url: reqUrl, data: outputData }
        break
      case 'mqtt-output':
        const pubBroker = nodeData.properties?.broker || 'mqtt://localhost:1883'
        const pubTopic = nodeData.properties?.topic || 'commands/'
        executionLog.value.push(`[${new Date().toLocaleTimeString()}] MQTT发布节点 ${getNodeText(nodeData)}: ${pubBroker} ${pubTopic}`)
        outputData = { broker: pubBroker, topic: pubTopic, data: outputData }
        break
      case 'debug-output':
        const format = nodeData.properties?.format || 'auto'
        executionLog.value.push(`[${new Date().toLocaleTimeString()}] 调试输出节点 ${getNodeText(nodeData)}: ${format} -> ${outputData}`)
        break

      // 处理节点
      case 'function-process':
        const funcCode = nodeData.properties?.function || 'return msg.payload'
        executionLog.value.push(`[${new Date().toLocaleTimeString()}] 函数处理节点 ${getNodeText(nodeData)}: 执行函数`)
        try {
          const func = new Function('msg', funcCode)
          outputData = func({ payload: outputData })
        } catch (error) {
          executionLog.value.push(`[${new Date().toLocaleTimeString()}] 函数处理节点 ${getNodeText(nodeData)}: 执行错误 - ${error}`)
        }
        break
      case 'template-process':
        const template = nodeData.properties?.template || '{{msg.payload}}'
        executionLog.value.push(`[${new Date().toLocaleTimeString()}] 模板处理节点 ${getNodeText(nodeData)}: 应用模板`)
        outputData = template.replace(/\{\{msg\.payload\}\}/g, outputData)
        break
      case 'convert-process':
        const convertOperation = nodeData.properties?.operation || 'toString'
        executionLog.value.push(`[${new Date().toLocaleTimeString()}] 转换处理节点 ${getNodeText(nodeData)}: ${convertOperation}`)
        switch (convertOperation) {
          case 'toString':
            outputData = String(outputData)
            break
          case 'toNumber':
            outputData = Number(outputData)
            break
          case 'toBoolean':
            outputData = Boolean(outputData)
            break
          case 'toJSON':
            outputData = JSON.stringify(outputData)
            break
          default:
            break
        }
        break

      // 逻辑节点
      case 'condition-logic':
        const logicCondition = nodeData.properties?.condition || 'msg.payload'
        const logicResult = eval(logicCondition.replace(/msg\.payload/g, JSON.stringify(outputData)))
        executionLog.value.push(`[${new Date().toLocaleTimeString()}] 条件判断节点 ${getNodeText(nodeData)}: ${logicCondition} -> ${logicResult}`)
        outputData = logicResult
        break
      case 'switch-logic':
        const switchProperty = nodeData.properties?.property || 'payload'
        executionLog.value.push(`[${new Date().toLocaleTimeString()}] 开关节点 ${getNodeText(nodeData)}: 检查 ${switchProperty}`)
        outputData = { property: switchProperty, value: outputData }
        break
      case 'delay-logic':
        const delayTimeout = nodeData.properties?.timeout || 1000
        executionLog.value.push(`[${new Date().toLocaleTimeString()}] 延迟节点 ${getNodeText(nodeData)}: 延迟 ${delayTimeout}ms`)
        await new Promise(resolve => setTimeout(resolve, delayTimeout))
        break

      // 存储节点
      case 'file-storage':
        const fileOperation = nodeData.properties?.operation || 'read'
        const filename = nodeData.properties?.filename || '/tmp/data.txt'
        executionLog.value.push(`[${new Date().toLocaleTimeString()}] 文件操作节点 ${getNodeText(nodeData)}: ${fileOperation} ${filename}`)
        outputData = { operation: fileOperation, filename, data: outputData }
        break
      case 'database-storage':
        const dbType = nodeData.properties?.dbType || 'sqlite'
        const query = nodeData.properties?.query || 'SELECT * FROM table'
        executionLog.value.push(`[${new Date().toLocaleTimeString()}] 数据库节点 ${getNodeText(nodeData)}: ${dbType} -> ${query}`)
        outputData = { dbType, query, data: outputData }
        break
      case 'context-storage':
        const contextOperation = nodeData.properties?.operation || 'set'
        const contextKey = nodeData.properties?.key || 'data'
        executionLog.value.push(`[${new Date().toLocaleTimeString()}] 上下文存储节点 ${getNodeText(nodeData)}: ${contextOperation} ${contextKey}`)
        outputData = { operation: contextOperation, key: contextKey, value: outputData }
        break

      default:
        executionLog.value.push(`[${new Date().toLocaleTimeString()}] 未知节点 ${getNodeText(nodeData)}: ${nodeData.type}`)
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

  const handleNodeUpdate = (updatedNode: any) => {
    selectedNode.value = updatedNode
  }
</script>

<template>
  <div class="w-screen h-screen flex flex-col overflow-hidden">
    <FlowEditor @node-select="handleNodeSelect" @flow-save="handleFlowSave" @flow-load="handleFlowLoad" @flow-run="handleFlowRun" @lf-ready="handleLfReady" />

    <div v-if="selectedNode" class="fixed right-5 top-5 w-80 bg-white rounded-lg shadow-lg z-50">
      <NodeConfig :node="selectedNode" :lf="lf" @close="selectedNode = null" @update="handleNodeUpdate" />
    </div>

    <div class="fixed right-5 bottom-5 w-96 h-72 bg-white rounded-lg shadow-lg z-50 flex flex-col">
      <div class="flex justify-between items-center p-3 border-b border-gray-200 bg-gray-50 rounded-t-lg">
        <h3 class="m-0 text-sm font-semibold text-gray-800">执行日志</h3>
        <Button variant="secondary" size="sm" @click="handleClearLog" class="text-xs">
          <Trash2 class="h-3 w-3 mr-1" />
          清空
        </Button>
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
