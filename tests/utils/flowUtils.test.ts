import { describe, it, expect } from 'vitest'
import {
  isProtectedNode,
  isStartNode,
  isEndNode,
  validateEdgeConnection,
  getNodeById,
  filterProtectedNodes,
  getProtectedNodeNames,
  calculateNodeSpacing,
  createClearedFlowData,
  isEmptyFlowData,
} from '@/utils/flowUtils'
import { DataType } from '@/types/model/node'

vi.mock('@/config/nodeConstants', () => ({
  PROTECTED_NODE_TYPES: ['start-node', 'end-node'],
  getProtectedNodeName: (type: string) =>
    type === 'start-node' ? '开始节点' : '结束节点',
}))

vi.mock('@/utils/typeUtils', () => ({
  isTypeCompatible: (source: string, target: string) => {
    if (source === target) return true
    if (source === DataType.ANY || target === DataType.ANY) return true
    return false
  },
}))

vi.mock('@/config/ui', () => ({
  NODE_LAYOUT: {
    HORIZONTAL_SPACING_MIN: 100,
    HORIZONTAL_SPACING_MAX: 400,
    SPACING_RATIO: 0.3,
    VERTICAL_OFFSET: 0,
  },
}))

vi.mock('@/utils/idUtils', () => ({
  generateNodeId: (type: string) => `${type}-testuuid`,
}))

describe('flowUtils', () => {
  describe('isProtectedNode', () => {
    it('应该识别开始节点为受保护节点', () => {
      expect(isProtectedNode('start-node')).toBe(true)
    })

    it('应该识别结束节点为受保护节点', () => {
      expect(isProtectedNode('end-node')).toBe(true)
    })

    it('应该不识别普通节点为受保护节点', () => {
      expect(isProtectedNode('http-node')).toBe(false)
      expect(isProtectedNode('condition-node')).toBe(false)
    })
  })

  describe('isStartNode', () => {
    it('应该识别开始节点', () => {
      expect(isStartNode('start-node')).toBe(true)
      expect(isStartNode('StartNode')).toBe(true)
    })

    it('应该不识别其他节点', () => {
      expect(isStartNode('end-node')).toBe(false)
      expect(isStartNode('http-node')).toBe(false)
    })
  })

  describe('isEndNode', () => {
    it('应该识别结束节点', () => {
      expect(isEndNode('end-node')).toBe(true)
      expect(isEndNode('EndNode')).toBe(true)
    })

    it('应该不识别其他节点', () => {
      expect(isEndNode('start-node')).toBe(false)
      expect(isEndNode('http-node')).toBe(false)
    })
  })

  describe('validateEdgeConnection', () => {
    it('应该验证有效的连接', () => {
      const sourceNode = {
        type: 'http-node',
        properties: { outputDataType: DataType.STRING },
      }
      const targetNode = {
        type: 'condition-node',
        properties: { outputDataType: DataType.STRING },
      }

      const result = validateEdgeConnection(sourceNode, targetNode)
      expect(result.valid).toBe(true)
    })

    it('应该检测数据类型不匹配', () => {
      const sourceNode = {
        type: 'http-node',
        text: 'HTTP请求',
        properties: { outputDataType: DataType.NUMBER },
      }
      const targetNode = {
        type: 'condition-node',
        text: '条件判断',
        properties: { outputDataType: DataType.STRING },
      }

      const result = validateEdgeConnection(sourceNode, targetNode)
      expect(result.valid).toBe(true)
      expect(result.warning).toBeDefined()
    })
  })

  describe('getNodeById', () => {
    it('应该根据ID获取节点', () => {
      const mockLf = {
        getGraphData: () => ({
          nodes: [
            { id: 'node-1', type: 'http-node' },
            { id: 'node-2', type: 'start-node' },
          ],
        }),
      }

      const node = getNodeById(mockLf, 'node-1')
      expect(node).toEqual({ id: 'node-1', type: 'http-node' })
    })

    it('当lfInstance为null时应该返回null', () => {
      const node = getNodeById(null, 'node-1')
      expect(node).toBeNull()
    })

    it('当节点不存在时应该返回undefined', () => {
      const mockLf = {
        getGraphData: () => ({
          nodes: [{ id: 'node-1' }],
        }),
      }

      const node = getNodeById(mockLf, 'non-existent')
      expect(node).toBeUndefined()
    })
  })

  describe('filterProtectedNodes', () => {
    it('应该分离受保护节点和可删除节点', () => {
      const nodes = [
        { id: 'node-1', type: 'http-node' },
        { id: 'node-2', type: 'start-node' },
        { id: 'node-3', type: 'end-node' },
        { id: 'node-4', type: 'condition-node' },
      ]

      const result = filterProtectedNodes(nodes)

      expect(result.protected).toHaveLength(2)
      expect(result.deletable).toHaveLength(2)
    })
  })

  describe('getProtectedNodeNames', () => {
    it('应该返回受保护节点的名称', () => {
      const nodes = [{ type: 'start-node' }, { type: 'end-node' }]

      const names = getProtectedNodeNames(nodes)
      expect(names).toBe('开始节点、结束节点')
    })
  })

  describe('calculateNodeSpacing', () => {
    it('应该计算节点间距', () => {
      const spacing = calculateNodeSpacing(800)
      expect(spacing).toBeGreaterThanOrEqual(100)
      expect(spacing).toBeLessThanOrEqual(400)
    })

    it('应该限制最小间距', () => {
      const spacing = calculateNodeSpacing(100)
      expect(spacing).toBeGreaterThanOrEqual(100)
    })

    it('应该限制最大间距', () => {
      const spacing = calculateNodeSpacing(2000)
      expect(spacing).toBeLessThanOrEqual(400)
    })
  })

  describe('createClearedFlowData', () => {
    it('应该创建清空后的流程数据', () => {
      const graphData = {
        nodes: [
          { id: 'node-1', type: 'http-node' },
          { id: 'node-2', type: 'start-node' },
          { id: 'node-3', type: 'end-node' },
        ],
        edges: [{ id: 'edge-1' }],
      }

      const cleared = createClearedFlowData(graphData)

      expect(cleared.nodes).toHaveLength(2)
      expect(cleared.edges).toHaveLength(0)
    })

    it('应该重置开始节点的inputVariables为空数组', () => {
      const graphData = {
        nodes: [
          {
            id: 'start-1',
            type: 'start-node',
            properties: {
              text: '开始',
              inputVariables: [
                { id: 'var-1', name: 'param1', type: 'string' },
                { id: 'var-2', name: 'param2', type: 'number' },
              ],
              data: '{"param1":"value1"}',
            },
          },
          { id: 'end-1', type: 'end-node', properties: { text: '结束' } },
        ],
        edges: [],
      }

      const cleared = createClearedFlowData(graphData)
      const startNode = cleared.nodes.find((n: any) => n.type === 'start-node')

      expect(startNode.properties.inputVariables).toEqual([])
      expect(startNode.properties.data).toBe('')
    })

    it('应该重置结束节点的outputVariables为空数组', () => {
      const graphData = {
        nodes: [
          { id: 'start-1', type: 'start-node', properties: { text: '开始' } },
          {
            id: 'end-1',
            type: 'end-node',
            properties: {
              text: '结束',
              outputVariables: [
                { id: 'out-1', name: 'result1', type: 'string' },
              ],
            },
          },
        ],
        edges: [],
      }

      const cleared = createClearedFlowData(graphData)
      const endNode = cleared.nodes.find((n: any) => n.type === 'end-node')

      expect(endNode.properties.outputVariables).toEqual([])
    })

    it('应该保留节点的基本属性如id、type、x、y', () => {
      const graphData = {
        nodes: [
          {
            id: 'start-1',
            type: 'start-node',
            x: 100,
            y: 200,
            properties: {
              text: '开始',
              inputVariables: [{ id: 'var-1', name: 'param1', type: 'string' }],
            },
          },
          {
            id: 'end-1',
            type: 'end-node',
            x: 300,
            y: 200,
            properties: { text: '结束' },
          },
        ],
        edges: [],
      }

      const cleared = createClearedFlowData(graphData)
      const startNode = cleared.nodes.find((n: any) => n.type === 'start-node')
      const endNode = cleared.nodes.find((n: any) => n.type === 'end-node')

      expect(startNode.id).toBe('start-1')
      expect(startNode.type).toBe('start-node')
      expect(startNode.x).toBe(100)
      expect(startNode.y).toBe(200)
      expect(endNode.id).toBe('end-1')
      expect(endNode.type).toBe('end-node')
    })

    it('应该正确处理连续多次清空操作', () => {
      const graphData1 = {
        nodes: [
          {
            id: 'start-1',
            type: 'start-node',
            properties: {
              text: '开始',
              inputVariables: [{ id: 'var-1', name: 'param1', type: 'string' }],
            },
          },
          {
            id: 'end-1',
            type: 'end-node',
            properties: {
              text: '结束',
              outputVariables: [
                { id: 'out-1', name: 'result1', type: 'string' },
              ],
            },
          },
        ],
        edges: [],
      }

      const cleared1 = createClearedFlowData(graphData1)
      expect(cleared1.nodes[0].properties.inputVariables).toEqual([])
      expect(cleared1.nodes[1].properties.outputVariables).toEqual([])

      const cleared2 = createClearedFlowData(cleared1)
      expect(cleared2.nodes[0].properties.inputVariables).toEqual([])
      expect(cleared2.nodes[1].properties.outputVariables).toEqual([])
    })

    it('应该正确处理没有变量定义的节点', () => {
      const graphData = {
        nodes: [
          {
            id: 'start-1',
            type: 'start-node',
            properties: { text: '开始' },
          },
          {
            id: 'end-1',
            type: 'end-node',
            properties: { text: '结束' },
          },
        ],
        edges: [],
      }

      const cleared = createClearedFlowData(graphData)
      const startNode = cleared.nodes.find((n: any) => n.type === 'start-node')
      const endNode = cleared.nodes.find((n: any) => n.type === 'end-node')

      expect(startNode.properties.inputVariables).toEqual([])
      expect(endNode.properties.outputVariables).toEqual([])
    })

    it('应该正确处理undefined和null的properties', () => {
      const graphData = {
        nodes: [
          {
            id: 'start-1',
            type: 'start-node',
            properties: null,
          },
          {
            id: 'end-1',
            type: 'end-node',
          },
        ],
        edges: [],
      }

      const cleared = createClearedFlowData(graphData)
      const startNode = cleared.nodes.find((n: any) => n.type === 'start-node')
      const endNode = cleared.nodes.find((n: any) => n.type === 'end-node')

      expect(startNode.properties.inputVariables).toEqual([])
      expect(startNode.properties.data).toBe('')
      expect(endNode.properties.outputVariables).toEqual([])
    })
  })

  describe('isEmptyFlowData', () => {
    it('应该识别空数据', () => {
      expect(isEmptyFlowData(null)).toBe(true)
      expect(isEmptyFlowData(undefined)).toBe(true)
      expect(isEmptyFlowData({})).toBe(true)
      expect(isEmptyFlowData({ nodes: [] })).toBe(true)
    })

    it('应该识别非空数据', () => {
      expect(isEmptyFlowData({ nodes: [{ id: 'node-1' }] })).toBe(false)
    })
  })
})
