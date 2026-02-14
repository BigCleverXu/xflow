import { ref, type Ref } from 'vue'
import { useFlowAnimation, type LogicFlowInstance } from './useFlowAnimation'
import { useLogStore } from '@/stores/log'
import { useExecutionStore, type ExecutionPath } from '@/stores/execution'

export interface FlowExecutorOptions {
  lf: Ref<LogicFlowInstance | null>
  nodeDelay?: number
  animationDuration?: number
}

export interface ExecutionNode {
  id: string
  type: string
  text?: string | { value: string }
  properties?: Record<string, any>
  processed: boolean
  hasConnection: boolean
}

export interface ExecutionEdge {
  id: string
  sourceNodeId: string
  targetNodeId: string
}

export interface FlowExecutionResult {
  success: boolean
  executedNodes: string[]
  executionPath: ExecutionPath[]
  error?: string
}

export function useFlowExecutor(options: FlowExecutorOptions) {
  const { lf, nodeDelay = 500, animationDuration = 300 } = options

  const isRunning = ref(false)
  const currentNodeId = ref<string | null>(null)
  const executionPath = ref<ExecutionPath[]>([])

  const flowAnimation = useFlowAnimation({
    lf,
    animationDuration,
  })

  const logStore = useLogStore()
  const executionStore = useExecutionStore()
  const { info, error, warning, debug } = logStore

  const getNodeText = (node: any): string => {
    if (!node) return ''
    const text = node.text
    return typeof text === 'string' ? text : text?.value || ''
  }

  const getConnectedNodeIds = (edges: ExecutionEdge[]): Set<string> => {
    const connectedIds = new Set<string>()
    edges.forEach(edge => {
      connectedIds.add(edge.sourceNodeId)
      connectedIds.add(edge.targetNodeId)
    })
    return connectedIds
  }

  const buildGraphData = () => {
    if (!lf.value) return null

    const graphData = lf.value.getGraphData() as any
    const nodes = graphData.nodes || []
    const edges = graphData.edges || []

    const connectedNodeIds = getConnectedNodeIds(edges)

    const nodeMap = new Map<string, ExecutionNode>()
    nodes.forEach((node: any) => {
      nodeMap.set(node.id, {
        ...node,
        processed: false,
        hasConnection: connectedNodeIds.has(node.id),
      })
    })

    const edgeMap = new Map<string, string[]>()
    edges.forEach((edge: any) => {
      if (!edgeMap.has(edge.sourceNodeId)) {
        edgeMap.set(edge.sourceNodeId, [])
      }
      edgeMap.get(edge.sourceNodeId)!.push(edge.targetNodeId)
    })

    const edgeIdMap = new Map<string, string>()
    edges.forEach((edge: any) => {
      const key = `${edge.sourceNodeId}-${edge.targetNodeId}`
      edgeIdMap.set(key, edge.id)
    })

    return { nodeMap, edgeMap, edgeIdMap, edges, connectedNodeIds }
  }

  const getStartNodes = (nodeMap: Map<string, ExecutionNode>, edges: ExecutionEdge[]): ExecutionNode[] => {
    const targetNodeIds = new Set(edges.map(e => e.targetNodeId))
    const startNodes: ExecutionNode[] = []

    nodeMap.forEach((node, nodeId) => {
      if (!targetNodeIds.has(nodeId) && node.hasConnection) {
        startNodes.push(node)
      }
    })

    return startNodes
  }

  const recordExecution = (
    nodeId: string,
    status: 'started' | 'completed' | 'error',
    edgeId?: string
  ) => {
    executionPath.value.push({
      nodeId,
      edgeId,
      timestamp: new Date(),
      status,
    })
    executionStore.recordExecution(nodeId, status, edgeId)
  }

  const executeNode = async (
    node: ExecutionNode,
    nodeMap: Map<string, ExecutionNode>,
    edgeMap: Map<string, string[]>,
    edgeIdMap: Map<string, string>
  ): Promise<void> => {
    if (node.processed) return

    const nodeData = nodeMap.get(node.id)
    if (!nodeData) return

    nodeData.processed = true
    currentNodeId.value = node.id
    executionStore.setCurrentNode(node.id)

    recordExecution(node.id, 'started')

    let outputData = nodeData.properties?.data || ''

    try {
      switch (nodeData.type) {
        case 'start-node':
          info(`开始节点 ${getNodeText(nodeData)}: 流程开始`, { nodeId: node.id, nodeType: nodeData.type })
          break
        case 'end-node':
          info(`结束节点 ${getNodeText(nodeData)}: 流程结束`, { nodeId: node.id, nodeType: nodeData.type })
          break

        case 'http-input':
          const httpMethod = nodeData.properties?.method || 'GET'
          const httpPath = nodeData.properties?.path || '/api/data'
          info(`HTTP输入节点 ${getNodeText(nodeData)}: ${httpMethod} ${httpPath}`, { nodeId: node.id, nodeType: nodeData.type })
          outputData = { method: httpMethod, path: httpPath, data: outputData }
          break
        case 'mqtt-input':
          const mqttBroker = nodeData.properties?.broker || 'mqtt://localhost:1883'
          const mqttTopic = nodeData.properties?.topic || 'sensors/#'
          info(`MQTT订阅节点 ${getNodeText(nodeData)}: ${mqttBroker} ${mqttTopic}`, { nodeId: node.id, nodeType: nodeData.type })
          outputData = { broker: mqttBroker, topic: mqttTopic, data: outputData }
          break
        case 'inject-input':
          const interval = nodeData.properties?.interval || 1000
          info(`定时器节点 ${getNodeText(nodeData)}: 间隔 ${interval}ms`, { nodeId: node.id, nodeType: nodeData.type })
          outputData = { interval, timestamp: new Date().toISOString(), data: outputData }
          break

        case 'http-request':
          const reqMethod = nodeData.properties?.method || 'GET'
          const reqUrl = nodeData.properties?.url || 'http://localhost:1880/api'
          info(`HTTP请求节点 ${getNodeText(nodeData)}: ${reqMethod} ${reqUrl}`, { nodeId: node.id, nodeType: nodeData.type })
          outputData = { method: reqMethod, url: reqUrl, data: outputData }
          break
        case 'mqtt-output':
          const pubBroker = nodeData.properties?.broker || 'mqtt://localhost:1883'
          const pubTopic = nodeData.properties?.topic || 'commands/'
          info(`MQTT发布节点 ${getNodeText(nodeData)}: ${pubBroker} ${pubTopic}`, { nodeId: node.id, nodeType: nodeData.type })
          outputData = { broker: pubBroker, topic: pubTopic, data: outputData }
          break
        case 'debug-output':
          const format = nodeData.properties?.format || 'auto'
          info(`调试输出节点 ${getNodeText(nodeData)}: ${format} -> ${JSON.stringify(outputData)}`, { nodeId: node.id, nodeType: nodeData.type })
          break

        case 'function-process':
          const funcCode = nodeData.properties?.function || 'return msg.payload'
          info(`函数处理节点 ${getNodeText(nodeData)}: 执行函数`, { nodeId: node.id, nodeType: nodeData.type })
          try {
            const func = new Function('msg', funcCode)
            outputData = func({ payload: outputData })
          } catch (err) {
            error(`函数处理节点 ${getNodeText(nodeData)}: 执行错误 - ${err}`, { nodeId: node.id, nodeType: nodeData.type })
          }
          break
        case 'template-process':
          const template = nodeData.properties?.template || '{{msg.payload}}'
          info(`模板处理节点 ${getNodeText(nodeData)}: 应用模板`, { nodeId: node.id, nodeType: nodeData.type })
          outputData = template.replace(/\{\{msg\.payload\}\}/g, String(outputData))
          break
        case 'convert-process':
          const convertOperation = nodeData.properties?.operation || 'toString'
          info(`转换处理节点 ${getNodeText(nodeData)}: ${convertOperation}`, { nodeId: node.id, nodeType: nodeData.type })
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
          }
          break

        case 'condition-logic':
          const logicCondition = nodeData.properties?.condition || 'msg.payload'
          const logicResult = eval(logicCondition.replace(/msg\.payload/g, JSON.stringify(outputData)))
          info(`条件判断节点 ${getNodeText(nodeData)}: ${logicCondition} -> ${logicResult}`, { nodeId: node.id, nodeType: nodeData.type })
          outputData = logicResult
          break
        case 'switch-logic':
          const switchProperty = nodeData.properties?.property || 'payload'
          info(`开关节点 ${getNodeText(nodeData)}: 检查 ${switchProperty}`, { nodeId: node.id, nodeType: nodeData.type })
          outputData = { property: switchProperty, value: outputData }
          break
        case 'delay-logic':
          const delayTimeout = nodeData.properties?.timeout || 1000
          info(`延迟节点 ${getNodeText(nodeData)}: 延迟 ${delayTimeout}ms`, { nodeId: node.id, nodeType: nodeData.type })
          await new Promise(resolve => setTimeout(resolve, delayTimeout))
          break

        case 'file-storage':
          const fileOperation = nodeData.properties?.operation || 'read'
          const filename = nodeData.properties?.filename || '/tmp/data.txt'
          info(`文件操作节点 ${getNodeText(nodeData)}: ${fileOperation} ${filename}`, { nodeId: node.id, nodeType: nodeData.type })
          outputData = { operation: fileOperation, filename, data: outputData }
          break
        case 'database-storage':
          const dbType = nodeData.properties?.dbType || 'sqlite'
          const query = nodeData.properties?.query || 'SELECT * FROM table'
          info(`数据库节点 ${getNodeText(nodeData)}: ${dbType} -> ${query}`, { nodeId: node.id, nodeType: nodeData.type })
          outputData = { dbType, query, data: outputData }
          break
        case 'context-storage':
          const contextOperation = nodeData.properties?.operation || 'set'
          const contextKey = nodeData.properties?.key || 'data'
          info(`上下文存储节点 ${getNodeText(nodeData)}: ${contextOperation} ${contextKey}`, { nodeId: node.id, nodeType: nodeData.type })
          outputData = { operation: contextOperation, key: contextKey, value: outputData }
          break

        default:
          warning(`未知节点 ${getNodeText(nodeData)}: ${nodeData.type}`, { nodeId: node.id, nodeType: nodeData.type })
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

      recordExecution(node.id, 'completed')

    } catch (err) {
      error(`节点 ${getNodeText(nodeData)} 执行错误: ${err}`, { nodeId: node.id, nodeType: nodeData.type })
      recordExecution(node.id, 'error')
    }

    const nextNodeIds = edgeMap.get(node.id) || []
    for (const nextNodeId of nextNodeIds) {
      const edgeKey = `${node.id}-${nextNodeId}`
      const edgeId = edgeIdMap.get(edgeKey)

      if (edgeId) {
        flowAnimation.highlightEdge(edgeId)
      }

      await new Promise(resolve => setTimeout(resolve, nodeDelay))

      const nextNode = nodeMap.get(nextNodeId)
      if (nextNode && !nextNode.processed) {
        await executeNode(nextNode, nodeMap, edgeMap, edgeIdMap)
      }

      if (edgeId) {
        flowAnimation.unhighlightEdge(edgeId)
      }
    }
  }

  const executeFlow = async (): Promise<FlowExecutionResult> => {
    if (!lf.value || isRunning.value) {
      return {
        success: false,
        executedNodes: [],
        executionPath: [],
        error: isRunning.value ? '流程正在执行中' : 'LogicFlow实例未初始化',
      }
    }

    isRunning.value = true
    executionPath.value = []
    executionStore.startExecution()
    flowAnimation.clearAllAnimations()

    const graphData = buildGraphData()
    if (!graphData) {
      isRunning.value = false
      return {
        success: false,
        executedNodes: [],
        executionPath: [],
        error: '无法获取流程图数据',
      }
    }

    const { nodeMap, edgeMap, edgeIdMap, edges, connectedNodeIds } = graphData

    debug(`流程执行开始，共 ${nodeMap.size} 个节点，${edges.length} 条连线`)

    const unconnectedNodes: string[] = []
    nodeMap.forEach((node, nodeId) => {
      if (!node.hasConnection) {
        unconnectedNodes.push(nodeId)
      }
    })

    if (unconnectedNodes.length > 0) {
      debug(`跳过 ${unconnectedNodes.length} 个未连接的节点: ${unconnectedNodes.join(', ')}`)
    }

    const startNodes = getStartNodes(nodeMap, edges)

    if (startNodes.length === 0) {
      warning('未找到起始节点（没有入边的节点）')
    }

    try {
      for (const startNode of startNodes) {
        await executeNode(startNode, nodeMap, edgeMap, edgeIdMap)
      }

      const executedNodes = executionPath.value
        .filter(p => p.status === 'completed')
        .map(p => p.nodeId)

      info('流程执行完成', {
        executedCount: executedNodes.length,
        skippedCount: unconnectedNodes.length,
      })

      return {
        success: true,
        executedNodes,
        executionPath: executionPath.value,
      }
    } catch (err) {
      error(`流程执行错误: ${err}`)
      executionStore.setError(String(err))
      return {
        success: false,
        executedNodes: [],
        executionPath: executionPath.value,
        error: String(err),
      }
    } finally {
      isRunning.value = false
      currentNodeId.value = null
      executionStore.stopExecution()
      flowAnimation.clearAllAnimations()
    }
  }

  const stopExecution = () => {
    isRunning.value = false
    currentNodeId.value = null
    executionStore.stopExecution()
    flowAnimation.clearAllAnimations()
    warning('流程执行已停止')
  }

  const resetExecution = () => {
    executionPath.value = []
    currentNodeId.value = null
    executionStore.resetExecution()
    flowAnimation.clearAllAnimations()
  }

  return {
    isRunning,
    currentNodeId,
    executionPath,
    executeFlow,
    stopExecution,
    resetExecution,
    flowAnimation,
  }
}

export type { LogicFlowInstance }
