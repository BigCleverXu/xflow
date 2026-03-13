import { describe, it, expect, vi, beforeEach } from 'vitest'
import { ref } from 'vue'
import { useFlowActions } from '@/composables/useFlowActions'

vi.mock('@/stores/app', () => ({
  useAppStore: () => ({
    setStatusText: vi.fn(),
    toggleSelectionMode: vi.fn(),
    isSelectionMode: false,
  }),
}))

vi.mock('@/stores/flow', () => ({
  useFlowStore: () => ({
    updateGraphData: vi.fn(),
  }),
}))

vi.mock('vue-sonner', () => ({
  toast: {
    error: vi.fn(),
    warning: vi.fn(),
    success: vi.fn(),
  },
}))

vi.mock('@/utils/flowUtils', () => ({
  isProtectedNode: vi.fn((type) => type === 'start-node' || type === 'end-node'),
  filterProtectedNodes: vi.fn((nodes) => {
    const protectedNodes = nodes.filter((n: any) => 
      n.type === 'start-node' || n.type === 'end-node'
    )
    const deletableNodes = nodes.filter((n: any) => 
      n.type !== 'start-node' && n.type !== 'end-node'
    )
    return { protected: protectedNodes, deletable: deletableNodes }
  }),
  getProtectedNodeNames: vi.fn((nodes) => 
    nodes.map((n: any) => n.text || n.type).join('、')
  ),
  createClearedFlowData: vi.fn((data) => ({
    nodes: data.nodes.filter((n: any) => 
      n.type === 'start-node' || n.type === 'end-node'
    ),
    edges: [],
  })),
  isStartNode: vi.fn((type) => type === 'start-node'),
  calculateNodeSpacing: vi.fn(() => 200),
}))

vi.mock('@/utils/dateUtils', () => ({
  toMillis: vi.fn(() => Date.now()),
}))

describe('useFlowActions', () => {
  let mockLfInstance: any
  let mockContainerRef: any

  beforeEach(() => {
    vi.clearAllMocks()
    
    mockLfInstance = {
      getGraphData: vi.fn(() => ({
        nodes: [
          { id: 'node-1', type: 'http-node', text: 'HTTP请求', x: 100, y: 100 },
          { id: 'node-2', type: 'start-node', text: '开始', x: 50, y: 100 },
          { id: 'node-3', type: 'end-node', text: '结束', x: 150, y: 100 },
        ],
        edges: [
          { id: 'edge-1', sourceNodeId: 'node-2', targetNodeId: 'node-1' },
        ],
      })),
      render: vi.fn(),
      zoom: vi.fn(),
      fitView: vi.fn(),
      getSelectElements: vi.fn(() => ({ nodes: [], edges: [] })),
      clearSelectElements: vi.fn(),
      deleteNode: vi.fn(),
      deleteEdge: vi.fn(),
      addNode: vi.fn(),
      openSelectionSelect: vi.fn(),
      closeSelectionSelect: vi.fn(),
      setProperties: vi.fn(),
      getNodeModelById: vi.fn(() => ({ x: 100, y: 100 })),
      extension: {
        miniMap: {
          show: vi.fn(),
          hide: vi.fn(),
        },
      },
      resize: vi.fn(),
    }

    mockContainerRef = ref({
      clientWidth: 800,
      clientHeight: 600,
    })
  })

  describe('handleSave', () => {
    it('应该调用lfInstance的getGraphData并执行回调', () => {
      const lfInstance = ref(mockLfInstance)
      const { handleSave } = useFlowActions({
        lfInstance,
        containerRef: mockContainerRef,
      })
      
      const onSave = vi.fn()
      handleSave(onSave)
      
      expect(mockLfInstance.getGraphData).toHaveBeenCalled()
      expect(onSave).toHaveBeenCalled()
    })

    it('当lfInstance为null时应该不执行任何操作', () => {
      const lfInstance = ref(null)
      const { handleSave } = useFlowActions({
        lfInstance,
        containerRef: mockContainerRef,
      })
      
      const onSave = vi.fn()
      handleSave(onSave)
      
      expect(onSave).not.toHaveBeenCalled()
    })
  })

  describe('handleLoad', () => {
    it('应该加载流程数据并渲染', () => {
      const lfInstance = ref(mockLfInstance)
      const { handleLoad } = useFlowActions({
        lfInstance,
        containerRef: mockContainerRef,
      })
      
      const loadedData = { nodes: [], edges: [] }
      const onLoad = vi.fn((callback) => callback(loadedData))
      
      handleLoad(onLoad)
      
      expect(mockLfInstance.render).toHaveBeenCalledWith(loadedData)
    })

    it('当没有数据时应该显示提示', () => {
      const lfInstance = ref(mockLfInstance)
      const { handleLoad } = useFlowActions({
        lfInstance,
        containerRef: mockContainerRef,
      })
      
      const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {})
      const onLoad = vi.fn((callback) => callback(null))
      
      handleLoad(onLoad)
      
      expect(alertSpy).toHaveBeenCalledWith('没有找到保存的流程')
      alertSpy.mockRestore()
    })
  })

  describe('handleClear', () => {
    it('应该清空画布但保留开始和结束节点', () => {
      const lfInstance = ref(mockLfInstance)
      const { handleClear } = useFlowActions({
        lfInstance,
        containerRef: mockContainerRef,
      })
      
      handleClear()
      
      expect(mockLfInstance.render).toHaveBeenCalled()
    })
  })

  describe('handleZoomIn', () => {
    it('应该调用zoom方法放大', () => {
      const lfInstance = ref(mockLfInstance)
      const { handleZoomIn } = useFlowActions({
        lfInstance,
        containerRef: mockContainerRef,
      })
      
      handleZoomIn()
      
      expect(mockLfInstance.zoom).toHaveBeenCalledWith(true)
    })
  })

  describe('handleZoomOut', () => {
    it('应该调用zoom方法缩小', () => {
      const lfInstance = ref(mockLfInstance)
      const { handleZoomOut } = useFlowActions({
        lfInstance,
        containerRef: mockContainerRef,
      })
      
      handleZoomOut()
      
      expect(mockLfInstance.zoom).toHaveBeenCalledWith(false)
    })
  })

  describe('handleFitView', () => {
    it('应该调用fitView方法', () => {
      const lfInstance = ref(mockLfInstance)
      const { handleFitView } = useFlowActions({
        lfInstance,
        containerRef: mockContainerRef,
      })
      
      handleFitView()
      
      expect(mockLfInstance.fitView).toHaveBeenCalled()
    })
  })

  describe('handleDeleteSelected', () => {
    it('当没有选中元素时应该不执行任何操作', () => {
      const lfInstance = ref(mockLfInstance)
      mockLfInstance.getSelectElements.mockReturnValue({ nodes: [], edges: [] })
      const { handleDeleteSelected } = useFlowActions({
        lfInstance,
        containerRef: mockContainerRef,
      })
      
      handleDeleteSelected()
      
      expect(mockLfInstance.deleteNode).not.toHaveBeenCalled()
      expect(mockLfInstance.deleteEdge).not.toHaveBeenCalled()
    })

    it('应该删除可删除的节点和边', () => {
      const lfInstance = ref(mockLfInstance)
      mockLfInstance.getSelectElements.mockReturnValue({
        nodes: [
          { id: 'node-1', type: 'http-node' },
          { id: 'node-2', type: 'start-node' },
        ],
        edges: [{ id: 'edge-1' }],
      })
      const { handleDeleteSelected } = useFlowActions({
        lfInstance,
        containerRef: mockContainerRef,
      })
      
      handleDeleteSelected()
      
      expect(mockLfInstance.deleteNode).toHaveBeenCalledWith('node-1')
      expect(mockLfInstance.deleteEdge).toHaveBeenCalledWith('edge-1')
      expect(mockLfInstance.deleteNode).not.toHaveBeenCalledWith('node-2')
    })
  })

  describe('handleCopySelected', () => {
    it('应该复制选中的节点', () => {
      const lfInstance = ref(mockLfInstance)
      mockLfInstance.getSelectElements.mockReturnValue({
        nodes: [{ id: 'node-1', type: 'http-node', x: 100, y: 100 }],
        edges: [],
      })
      const { handleCopySelected } = useFlowActions({
        lfInstance,
        containerRef: mockContainerRef,
      })
      
      handleCopySelected()
      
      expect(mockLfInstance.addNode).toHaveBeenCalled()
      const addedNode = mockLfInstance.addNode.mock.calls[0][0]
      expect(addedNode.id).toContain('node-1-copy-')
      expect(addedNode.x).toBe(120)
      expect(addedNode.y).toBe(120)
    })

    it('当没有选中节点时应该不执行任何操作', () => {
      const lfInstance = ref(mockLfInstance)
      mockLfInstance.getSelectElements.mockReturnValue({ nodes: [], edges: [] })
      const { handleCopySelected } = useFlowActions({
        lfInstance,
        containerRef: mockContainerRef,
      })
      
      handleCopySelected()
      
      expect(mockLfInstance.addNode).not.toHaveBeenCalled()
    })
  })

  describe('handleToggleMiniMap', () => {
    it('应该切换小地图的显示状态', () => {
      const lfInstance = ref(mockLfInstance)
      const { handleToggleMiniMap, miniMapVisible } = useFlowActions({
        lfInstance,
        containerRef: mockContainerRef,
      })
      
      expect(miniMapVisible.value).toBe(false)
      
      handleToggleMiniMap()
      expect(miniMapVisible.value).toBe(true)
      expect(mockLfInstance.extension.miniMap.show).toHaveBeenCalled()
      
      handleToggleMiniMap()
      expect(miniMapVisible.value).toBe(false)
      expect(mockLfInstance.extension.miniMap.hide).toHaveBeenCalled()
    })
  })
})
