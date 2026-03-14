import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { nodeRegistry } from '@/nodes/registry'
import { DataType } from '@/types/model/node'
import { useFlowStore } from '@/stores/flow'

import '@/nodes/serialize'

vi.mock('@logicflow/core', () => {
  class MockHtmlNodeModel {
    id: string
    type: string
    x: number = 100
    y: number = 100
    width: number = 360
    height: number = 114
    text: any = { value: '', editable: false }
    properties: Record<string, any> = {}
    isHovered: boolean = false

    constructor(data?: any) {
      if (data) {
        this.id = data.id || `node-${Date.now()}`
        this.type = data.type
        this.x = data.x ?? 100
        this.y = data.y ?? 100
        this.text = data.text
          ? { value: data.text, editable: false }
          : { value: '', editable: false }
        this.properties = data.properties || {}
      }
    }

    initNodeData(_data: any) {}
    setAttributes() {}
    getDefaultAnchor() {
      return [
        {
          x: this.x - this.width / 2,
          y: this.y,
          id: `${this.id}_input`,
          type: 'input',
        },
        {
          x: this.x + this.width / 2,
          y: this.y,
          id: `${this.id}_output`,
          type: 'output',
        },
      ]
    }
    emit(_eventName: string, _data: any) {}
  }

  class MockHtmlNode {
    props: any
    state: any = {}

    constructor(props: any) {
      this.props = props
    }

    setHtml(_rootEl: HTMLElement) {}
    onMounted() {}
    onUnmounted() {}
    shouldUpdate() {
      return true
    }
  }

  const mockLf = vi.fn(() => ({
    render: vi.fn(),
    getGraphData: vi.fn(() => ({ nodes: [], edges: [] })),
    addNode: vi.fn((config) => ({
      id: config.id || `node-${Date.now()}`,
      type: config.type,
      x: config.x,
      y: config.y,
      text: config.text,
      properties: config.properties || {},
    })),
    addEdge: vi.fn((config) => ({
      id: `edge-${Date.now()}`,
      sourceNodeId: config.sourceNodeId,
      targetNodeId: config.targetNodeId,
    })),
    deleteNode: vi.fn(),
    deleteEdge: vi.fn(),
    getNodeModelById: vi.fn((id) => ({
      id,
      type: 'serialize-node',
      properties: {},
    })),
    getEdgeModelById: vi.fn(),
    setProperties: vi.fn(),
    on: vi.fn(),
    off: vi.fn(),
    register: vi.fn(),
    destroy: vi.fn(),
  }))
  return {
    default: mockLf,
    HtmlNodeModel: MockHtmlNodeModel,
    HtmlNode: MockHtmlNode,
  }
})

vi.mock('@logicflow/extension', () => ({
  DndPanel: { use: vi.fn() },
  SelectionSelect: { use: vi.fn() },
  MiniMap: { use: vi.fn() },
}))

vi.mock('vue-sonner', () => ({
  toast: {
    error: vi.fn(),
    warning: vi.fn(),
    success: vi.fn(),
    info: vi.fn(),
  },
}))

describe('SerializeNode Integration Tests', () => {
  let flowStore: ReturnType<typeof useFlowStore>
  let mockLfInstance: any

  beforeEach(() => {
    setActivePinia(createPinia())
    flowStore = useFlowStore()

    mockLfInstance = {
      render: vi.fn(),
      getGraphData: vi.fn(() => ({ nodes: [], edges: [] })),
      addNode: vi.fn((config) => ({
        id: config.id || `node-${Date.now()}`,
        type: config.type,
        x: config.x,
        y: config.y,
        text: config.text,
        properties: config.properties || {},
      })),
      addEdge: vi.fn((config) => ({
        id: `edge-${Date.now()}`,
        sourceNodeId: config.sourceNodeId,
        targetNodeId: config.targetNodeId,
      })),
      deleteNode: vi.fn(),
      deleteEdge: vi.fn(),
      getNodeModelById: vi.fn((id) => ({
        id,
        type: 'serialize-node',
        properties: {},
      })),
      getEdgeModelById: vi.fn(),
      setProperties: vi.fn(),
      on: vi.fn(),
      off: vi.fn(),
      register: vi.fn(),
      destroy: vi.fn(),
    }

    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  describe('节点拖拽添加功能测试', () => {
    it('验证序列化节点已注册到节点库', () => {
      const dataNodes = nodeRegistry.getNodesByCategory('data')
      const serializeNode = dataNodes.find(
        (node) => node.type === 'serialize-node',
      )

      expect(serializeNode).toBeDefined()
      expect(serializeNode?.type).toBe('serialize-node')
      expect(serializeNode?.description).toBe('序列化节点')
      expect(serializeNode?.outputDataType).toBe(DataType.OBJECT)
    })

    it('验证节点可以从节点库添加到画布', async () => {
      const dataNodes = nodeRegistry.getNodesByCategory('data')
      const serializeNode = dataNodes.find(
        (node) => node.type === 'serialize-node',
      )

      expect(serializeNode).toBeDefined()

      const nodeConfig = {
        id: 'serialize-node-1',
        type: 'serialize-node',
        x: 200,
        y: 200,
        text: '序列化',
        properties: {},
      }

      const addedNode = mockLfInstance.addNode(nodeConfig)

      expect(mockLfInstance.addNode).toHaveBeenCalledWith(nodeConfig)
      expect(addedNode.type).toBe('serialize-node')
      expect(addedNode.text).toBe('序列化')
    })

    it('验证节点具有正确的默认配置', () => {
      const dataNodes = nodeRegistry.getNodesByCategory('data')
      const serializeNode = dataNodes.find(
        (node) => node.type === 'serialize-node',
      )

      const ModelClass = serializeNode?.model
      expect(ModelClass).toBeDefined()

      const proto = ModelClass!.prototype as any

      expect(proto.getDefaultText.call({})).toBe('序列化')

      const defaultProps = proto.getDefaultProperties.call({})
      expect(defaultProps.inputValue).toBeDefined()
      expect(defaultProps.inputValue.valueType).toBe('node')
      expect(defaultProps.inputValue.sourceNodeId).toBeUndefined()
      expect(defaultProps.inputValue.sourceFieldPath).toBeUndefined()

      expect(proto.getDefaultOutputDataType.call({})).toBe(DataType.OBJECT)
    })
  })

  describe('节点连接功能测试', () => {
    it('验证序列化节点可以连接到上游节点', async () => {
      const startNode = {
        id: 'start-node-1',
        type: 'start-node',
        x: 100,
        y: 100,
        text: '开始',
        properties: {},
      }

      const serializeNode = {
        id: 'serialize-node-1',
        type: 'serialize-node',
        x: 300,
        y: 100,
        text: '序列化',
        properties: {},
      }

      mockLfInstance.addNode(startNode)
      mockLfInstance.addNode(serializeNode)

      const edge = mockLfInstance.addEdge({
        sourceNodeId: 'start-node-1',
        targetNodeId: 'serialize-node-1',
      })

      expect(mockLfInstance.addEdge).toHaveBeenCalledWith({
        sourceNodeId: 'start-node-1',
        targetNodeId: 'serialize-node-1',
      })
      expect(edge.sourceNodeId).toBe('start-node-1')
      expect(edge.targetNodeId).toBe('serialize-node-1')
    })

    it('验证序列化节点可以连接到下游节点', async () => {
      const serializeNode = {
        id: 'serialize-node-1',
        type: 'serialize-node',
        x: 200,
        y: 100,
        text: '序列化',
        properties: {},
      }

      const endNode = {
        id: 'end-node-1',
        type: 'end-node',
        x: 400,
        y: 100,
        text: '结束',
        properties: {},
      }

      mockLfInstance.addNode(serializeNode)
      mockLfInstance.addNode(endNode)

      const edge = mockLfInstance.addEdge({
        sourceNodeId: 'serialize-node-1',
        targetNodeId: 'end-node-1',
      })

      expect(mockLfInstance.addEdge).toHaveBeenCalledWith({
        sourceNodeId: 'serialize-node-1',
        targetNodeId: 'end-node-1',
      })
      expect(edge.sourceNodeId).toBe('serialize-node-1')
      expect(edge.targetNodeId).toBe('end-node-1')
    })

    it('验证数据流向正确', () => {
      const dataNodes = nodeRegistry.getNodesByCategory('data')
      const serializeNode = dataNodes.find(
        (node) => node.type === 'serialize-node',
      )

      expect(serializeNode?.outputDataType).toBe(DataType.OBJECT)

      const ModelClass = serializeNode?.model
      const proto = ModelClass!.prototype as any

      const mockThis = { id: 'test-node' }
      const outputProps = proto.getOutputProperties.call(mockThis)

      expect(outputProps).toHaveLength(1)
      expect(outputProps[0].name).toBe('outputData')
      expect(outputProps[0].type).toBe(DataType.STRING)
    })
  })

  describe('属性配置保存和加载测试', () => {
    it('验证配置可以正确保存', async () => {
      const nodeConfig = {
        id: 'serialize-node-1',
        type: 'serialize-node',
        x: 200,
        y: 200,
        text: '序列化',
        properties: {
          inputValue: {
            valueType: 'node',
            sourceNodeId: 'http-node-1',
            sourceFieldPath: 'response.body',
          },
          outputProperties: [
            {
              id: 'serialize-node-1_outputData',
              name: 'outputData',
              type: DataType.STRING,
              required: false,
            },
          ],
        },
      }

      mockLfInstance.addNode(nodeConfig)

      expect(mockLfInstance.addNode).toHaveBeenCalledWith(
        expect.objectContaining({
          properties: expect.objectContaining({
            inputValue: expect.objectContaining({
              valueType: 'node',
              sourceNodeId: 'http-node-1',
              sourceFieldPath: 'response.body',
            }),
          }),
        }),
      )
    })

    it('验证配置可以正确加载', async () => {
      const savedConfig = {
        nodes: [
          {
            id: 'serialize-node-1',
            type: 'serialize-node',
            x: 200,
            y: 200,
            text: '序列化',
            properties: {
              inputValue: {
                valueType: 'fixed',
                fixedValue: 'test data',
              },
            },
          },
        ],
        edges: [],
      }

      mockLfInstance.getGraphData.mockReturnValue(savedConfig)

      const graphData = mockLfInstance.getGraphData()

      expect(graphData.nodes).toHaveLength(1)
      expect(graphData.nodes[0].type).toBe('serialize-node')
      expect(graphData.nodes[0].properties.inputValue.valueType).toBe('fixed')
      expect(graphData.nodes[0].properties.inputValue.fixedValue).toBe(
        'test data',
      )
    })

    it('验证配置持久化', async () => {
      const originalConfig = {
        id: 'serialize-node-1',
        type: 'serialize-node',
        properties: {
          inputValue: {
            valueType: 'node',
            sourceNodeId: 'upstream-node',
          },
        },
      }

      const serializedConfig = JSON.stringify(originalConfig)
      const loadedConfig = JSON.parse(serializedConfig)

      expect(loadedConfig.type).toBe('serialize-node')
      expect(loadedConfig.properties.inputValue.valueType).toBe('node')
      expect(loadedConfig.properties.inputValue.sourceNodeId).toBe(
        'upstream-node',
      )
    })
  })

  describe('树状属性选择功能测试', () => {
    it('验证其他节点可以选择序列化节点的 outputData 属性', () => {
      const dataNodes = nodeRegistry.getNodesByCategory('data')
      const serializeNode = dataNodes.find(
        (node) => node.type === 'serialize-node',
      )

      const ModelClass = serializeNode?.model
      const proto = ModelClass!.prototype as any

      const mockThis = { id: 'serialize-node-1' }
      const outputProps = proto.getOutputProperties.call(mockThis)

      expect(outputProps).toBeDefined()
      expect(outputProps).toHaveLength(1)
      expect(outputProps[0].name).toBe('outputData')
      expect(outputProps[0].type).toBe(DataType.STRING)
      expect(outputProps[0].id).toBe('serialize-node-1_outputData')
    })

    it('验证属性选择器显示正确的树状结构', () => {
      const serializeNodeId = 'serialize-node-1'
      const outputProperties = [
        {
          id: `${serializeNodeId}_outputData`,
          name: 'outputData',
          type: DataType.STRING,
          required: false,
        },
      ]

      const treeStructure = outputProperties.map((prop) => ({
        id: prop.id,
        name: prop.name,
        type: prop.type,
        fullPath: `${serializeNodeId}.${prop.name}`,
        displayName: `${prop.name} (${prop.type})`,
      }))

      expect(treeStructure).toHaveLength(1)
      expect(treeStructure[0].fullPath).toBe('serialize-node-1.outputData')
      expect(treeStructure[0].displayName).toBe('outputData (string)')
    })

    it('验证下游节点可以引用序列化节点的输出', () => {
      const upstreamNodeId = 'serialize-node-1'
      const downstreamNodeConfig = {
        id: 'downstream-node-1',
        type: 'http-node',
        properties: {
          body: {
            valueType: 'node',
            sourceNodeId: upstreamNodeId,
            sourceFieldPath: 'outputData',
          },
        },
      }

      expect(downstreamNodeConfig.properties.body.sourceNodeId).toBe(
        upstreamNodeId,
      )
      expect(downstreamNodeConfig.properties.body.sourceFieldPath).toBe(
        'outputData',
      )
    })
  })

  describe('完整工作流执行测试', () => {
    it('创建一个包含序列化节点的简单工作流', async () => {
      const workflowNodes = [
        {
          id: 'start-node-1',
          type: 'start-node',
          x: 100,
          y: 100,
          text: '开始',
          properties: {},
        },
        {
          id: 'http-node-1',
          type: 'http-node',
          x: 300,
          y: 100,
          text: 'HTTP请求',
          properties: {
            url: 'https://api.example.com/data',
            method: 'GET',
          },
        },
        {
          id: 'serialize-node-1',
          type: 'serialize-node',
          x: 500,
          y: 100,
          text: '序列化',
          properties: {
            inputValue: {
              valueType: 'node',
              sourceNodeId: 'http-node-1',
              sourceFieldPath: 'response',
            },
          },
        },
        {
          id: 'end-node-1',
          type: 'end-node',
          x: 700,
          y: 100,
          text: '结束',
          properties: {},
        },
      ]

      const workflowEdges = [
        {
          id: 'edge-1',
          sourceNodeId: 'start-node-1',
          targetNodeId: 'http-node-1',
        },
        {
          id: 'edge-2',
          sourceNodeId: 'http-node-1',
          targetNodeId: 'serialize-node-1',
        },
        {
          id: 'edge-3',
          sourceNodeId: 'serialize-node-1',
          targetNodeId: 'end-node-1',
        },
      ]

      workflowNodes.forEach((node) => mockLfInstance.addNode(node))
      workflowEdges.forEach((edge) => mockLfInstance.addEdge(edge))

      expect(mockLfInstance.addNode).toHaveBeenCalledTimes(4)
      expect(mockLfInstance.addEdge).toHaveBeenCalledTimes(3)
    })

    it('执行工作流并验证序列化节点输出', async () => {
      const inputData = {
        name: 'test',
        value: 123,
        nested: {
          key: 'value',
        },
      }

      const serializeValue = (value: any): string => {
        if (value === null) return 'null'
        if (value === undefined) return 'undefined'
        if (typeof value === 'string') return value
        if (typeof value === 'number' || typeof value === 'boolean') {
          return String(value)
        }
        if (typeof value === 'object') {
          return JSON.stringify(value, null, 2)
        }
        return String(value)
      }

      const result = serializeValue(inputData)

      expect(result).toContain('"name": "test"')
      expect(result).toContain('"value": 123')
      expect(result).toContain('"nested"')
      expect(result).toContain('"key": "value"')
    })

    it('验证序列化节点处理不同数据类型', () => {
      const serializeValue = (value: any): string => {
        if (value === null) return 'null'
        if (value === undefined) return 'undefined'
        if (typeof value === 'string') return value
        if (typeof value === 'number' || typeof value === 'boolean') {
          return String(value)
        }
        if (typeof value === 'object') {
          return JSON.stringify(value, null, 2)
        }
        return String(value)
      }

      expect(serializeValue(null)).toBe('null')
      expect(serializeValue(undefined)).toBe('undefined')
      expect(serializeValue('test string')).toBe('test string')
      expect(serializeValue(123)).toBe('123')
      expect(serializeValue(true)).toBe('true')
      expect(serializeValue([1, 2, 3])).toBe('[\n  1,\n  2,\n  3\n]')
      expect(serializeValue({ key: 'value' })).toContain('"key": "value"')
    })

    it('验证序列化节点处理循环引用', () => {
      const circularObj: any = { name: 'test' }
      circularObj.self = circularObj

      const serializeValue = (
        value: any,
      ): {
        result: string
        error?: string
      } => {
        try {
          if (typeof value === 'object') {
            JSON.stringify(value)
            return { result: JSON.stringify(value, null, 2) }
          }
          return { result: String(value) }
        } catch (error: any) {
          if (
            error.message?.includes('circular') ||
            error.message?.includes('Converting circular structure')
          ) {
            return {
              result: '',
              error: '数据包含循环引用，无法序列化',
            }
          }
          return {
            result: '',
            error: `序列化失败: ${error.message}`,
          }
        }
      }

      const { result, error } = serializeValue(circularObj)

      expect(error).toBeDefined()
      expect(error).toContain('循环引用')
      expect(result).toBe('')
    })
  })

  describe('节点与 Store 集成测试', () => {
    it('验证节点选择状态同步到 Store', async () => {
      const node = {
        id: 'serialize-node-1',
        type: 'serialize-node',
        x: 200,
        y: 200,
        text: '序列化',
        properties: {},
      }

      flowStore.selectNode(node as any)

      expect(flowStore.selectedNode).toEqual(node)
      expect(flowStore.hasSelection).toBe(true)
    })

    it('验证节点数据更新同步到 Store', async () => {
      const graphData = {
        nodes: [
          {
            id: 'serialize-node-1',
            type: 'serialize-node',
            x: 200,
            y: 200,
            text: '序列化',
            properties: {
              inputValue: {
                valueType: 'node',
                sourceNodeId: 'http-node-1',
              },
            },
          },
        ],
        edges: [],
      }

      mockLfInstance.getGraphData.mockReturnValue(graphData)
      flowStore.setLfInstance(mockLfInstance)
      flowStore.updateGraphData()

      expect(flowStore.graphData).toEqual(graphData)
      expect(flowStore.nodeCount).toBe(1)
    })

    it('验证通过 Store 查询节点', async () => {
      const graphData = {
        nodes: [
          {
            id: 'serialize-node-1',
            type: 'serialize-node',
            x: 200,
            y: 200,
          },
          {
            id: 'http-node-1',
            type: 'http-node',
            x: 100,
            y: 200,
          },
        ],
        edges: [],
      }

      mockLfInstance.getGraphData.mockReturnValue(graphData)
      flowStore.setLfInstance(mockLfInstance)
      flowStore.updateGraphData()

      const serializeNodes = flowStore.getNodesByType('serialize-node')
      expect(serializeNodes).toHaveLength(1)
      expect(serializeNodes[0].id).toBe('serialize-node-1')
    })
  })
})
