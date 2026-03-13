import { describe, it, expect, vi, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useFlowStore } from '@/stores/flow'

describe('useFlowStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  describe('初始状态', () => {
    it('应该有正确的初始值', () => {
      const store = useFlowStore()

      expect(store.lfInstance).toBeNull()
      expect(store.selectedNode).toBeNull()
      expect(store.graphData).toBeNull()
    })
  })

  describe('setLfInstance', () => {
    it('应该设置LogicFlow实例', () => {
      const store = useFlowStore()
      const mockLf = { id: 'test-lf' } as any

      store.setLfInstance(mockLf)
      expect(store.lfInstance).toBe(mockLf)

      store.setLfInstance(null)
      expect(store.lfInstance).toBeNull()
    })
  })

  describe('selectNode', () => {
    it('应该选中节点', () => {
      const store = useFlowStore()
      const node = { id: 'node-1', type: 'http-node' } as any

      store.selectNode(node)
      expect(store.selectedNode).toEqual(node)

      store.selectNode(null)
      expect(store.selectedNode).toBeNull()
    })
  })

  describe('updateGraphData', () => {
    it('当lfInstance为null时应该设置graphData为null', () => {
      const store = useFlowStore()

      store.updateGraphData()
      expect(store.graphData).toBeNull()
    })

    it('应该从lfInstance获取图数据', () => {
      const store = useFlowStore()
      const mockLf = {
        getGraphData: vi.fn(() => ({
          nodes: [{ id: 'node-1' }],
          edges: [{ id: 'edge-1' }],
        })),
      } as any

      store.setLfInstance(mockLf)
      store.updateGraphData()

      expect(mockLf.getGraphData).toHaveBeenCalled()
      expect(store.graphData).toEqual({
        nodes: [{ id: 'node-1' }],
        edges: [{ id: 'edge-1' }],
      })
    })
  })

  describe('updateSelectedNode', () => {
    it('应该更新选中的节点', () => {
      const store = useFlowStore()
      const node = { id: 'node-1', type: 'http-node', text: '原始' } as any

      store.selectNode(node)
      store.updateSelectedNode({ text: '更新后' })

      expect(store.selectedNode?.text).toBe('更新后')
    })

    it('当没有选中节点时应该不执行任何操作', () => {
      const store = useFlowStore()

      store.updateSelectedNode({ text: '更新' })
      expect(store.selectedNode).toBeNull()
    })
  })

  describe('clearSelection', () => {
    it('应该清除选中的节点', () => {
      const store = useFlowStore()
      const node = { id: 'node-1' } as any

      store.selectNode(node)
      store.clearSelection()

      expect(store.selectedNode).toBeNull()
    })
  })

  describe('getNodeById', () => {
    it('应该根据ID获取节点', () => {
      const store = useFlowStore()
      const mockLf = {
        getGraphData: vi.fn(() => ({
          nodes: [
            { id: 'node-1', type: 'http-node' },
            { id: 'node-2', type: 'start-node' },
          ],
          edges: [],
        })),
      } as any

      store.setLfInstance(mockLf)
      store.updateGraphData()

      const node = store.getNodeById('node-1')
      expect(node).toEqual({ id: 'node-1', type: 'http-node' })
    })

    it('当节点不存在时应该返回undefined', () => {
      const store = useFlowStore()
      const mockLf = {
        getGraphData: vi.fn(() => ({
          nodes: [{ id: 'node-1' }],
          edges: [],
        })),
      } as any

      store.setLfInstance(mockLf)
      store.updateGraphData()

      const node = store.getNodeById('non-existent')
      expect(node).toBeUndefined()
    })
  })

  describe('getEdgeById', () => {
    it('应该根据ID获取边', () => {
      const store = useFlowStore()
      const mockLf = {
        getGraphData: vi.fn(() => ({
          nodes: [],
          edges: [
            { id: 'edge-1', sourceNodeId: 'node-1', targetNodeId: 'node-2' },
          ],
        })),
      } as any

      store.setLfInstance(mockLf)
      store.updateGraphData()

      const edge = store.getEdgeById('edge-1')
      expect(edge).toEqual({
        id: 'edge-1',
        sourceNodeId: 'node-1',
        targetNodeId: 'node-2',
      })
    })
  })

  describe('getNodesByType', () => {
    it('应该根据类型获取节点列表', () => {
      const store = useFlowStore()
      const mockLf = {
        getGraphData: vi.fn(() => ({
          nodes: [
            { id: 'node-1', type: 'http-node' },
            { id: 'node-2', type: 'http-node' },
            { id: 'node-3', type: 'start-node' },
          ],
          edges: [],
        })),
      } as any

      store.setLfInstance(mockLf)
      store.updateGraphData()

      const nodes = store.getNodesByType('http-node')
      expect(nodes).toHaveLength(2)
    })
  })

  describe('getConnectedEdges', () => {
    it('应该获取连接到指定节点的所有边', () => {
      const store = useFlowStore()
      const mockLf = {
        getGraphData: vi.fn(() => ({
          nodes: [],
          edges: [
            { id: 'edge-1', sourceNodeId: 'node-1', targetNodeId: 'node-2' },
            { id: 'edge-2', sourceNodeId: 'node-2', targetNodeId: 'node-3' },
            { id: 'edge-3', sourceNodeId: 'node-3', targetNodeId: 'node-4' },
          ],
        })),
      } as any

      store.setLfInstance(mockLf)
      store.updateGraphData()

      const edges = store.getConnectedEdges('node-2')
      expect(edges).toHaveLength(2)
    })
  })

  describe('计算属性', () => {
    it('nodeCount应该返回节点数量', () => {
      const store = useFlowStore()
      const mockLf = {
        getGraphData: vi.fn(() => ({
          nodes: [{ id: 'node-1' }, { id: 'node-2' }],
          edges: [],
        })),
      } as any

      store.setLfInstance(mockLf)
      store.updateGraphData()

      expect(store.nodeCount).toBe(2)
    })

    it('edgeCount应该返回边数量', () => {
      const store = useFlowStore()
      const mockLf = {
        getGraphData: vi.fn(() => ({
          nodes: [],
          edges: [{ id: 'edge-1' }, { id: 'edge-2' }, { id: 'edge-3' }],
        })),
      } as any

      store.setLfInstance(mockLf)
      store.updateGraphData()

      expect(store.edgeCount).toBe(3)
    })

    it('hasInstance应该返回是否有实例', () => {
      const store = useFlowStore()

      expect(store.hasInstance).toBe(false)

      store.setLfInstance({} as any)
      expect(store.hasInstance).toBe(true)
    })

    it('hasSelection应该返回是否有选中节点', () => {
      const store = useFlowStore()

      expect(store.hasSelection).toBe(false)

      store.selectNode({} as any)
      expect(store.hasSelection).toBe(true)
    })
  })

  describe('$reset', () => {
    it('应该重置所有状态', () => {
      const store = useFlowStore()

      store.setLfInstance({} as any)
      store.selectNode({} as any)
      store.$reset()

      expect(store.lfInstance).toBeNull()
      expect(store.selectedNode).toBeNull()
      expect(store.graphData).toBeNull()
    })
  })
})
