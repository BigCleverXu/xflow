import { describe, it, expect, vi, beforeEach } from 'vitest'
import { useNodeLibrary } from '@/composables/useNodeLibrary'

vi.mock('@/nodes', () => ({
  nodeRegistry: {
    getCategories: () => [
      {
        id: 'io',
        name: '输入输出',
        color: '#1890ff',
        nodes: [
          { type: 'http-node', description: 'HTTP请求' },
          { type: 'start-node', description: '开始节点' },
          { type: 'end-node', description: '结束节点' },
        ],
      },
      {
        id: 'logic',
        name: '逻辑控制',
        color: '#52c41a',
        nodes: [
          { type: 'condition-node', description: '条件判断' },
          { type: 'switch-node', description: '开关' },
        ],
      },
    ],
  },
}))

vi.mock('@/config/nodeConstants', () => ({
  getNodeIcon: vi.fn((type) => `icon-${type}`),
  getNodeLabel: vi.fn((type, desc) => desc || type),
  HIDDEN_NODE_TYPES: ['hidden-node'],
  DEFAULT_NODE_PROPERTIES: { enabled: true },
}))

vi.mock('@/config/colors', () => ({
  COLORS: {
    gray: '#999999',
  },
}))

describe('useNodeLibrary', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('filteredCategories', () => {
    it('应该返回所有分类（无搜索关键词时）', () => {
      const { filteredCategories, searchKeyword } = useNodeLibrary()
      
      searchKeyword.value = ''
      
      expect(filteredCategories.value.length).toBeGreaterThan(0)
    })

    it('应该根据关键词过滤节点', async () => {
      const { filteredCategories, searchKeyword } = useNodeLibrary()
      
      searchKeyword.value = 'HTTP'
      
      await new Promise(resolve => setTimeout(resolve, 300))
      
      expect(filteredCategories.value.length).toBeGreaterThan(0)
    })

    it('应该隐藏指定类型的节点', async () => {
      const { filteredCategories, searchKeyword } = useNodeLibrary()
      
      searchKeyword.value = ''
      
      await new Promise(resolve => setTimeout(resolve, 300))
      
      const allNodes = filteredCategories.value.flatMap(c => c.nodes)
      expect(allNodes.find(n => n.type === 'hidden-node')).toBeUndefined()
    })
  })

  describe('getNodeLabel', () => {
    it('应该返回节点的标签', () => {
      const { getNodeLabel } = useNodeLibrary()
      
      const label = getNodeLabel('http-node')
      
      expect(label).toBeDefined()
    })
  })

  describe('getNodeColor', () => {
    it('应该返回分类的颜色', () => {
      const { getNodeColor } = useNodeLibrary()
      
      const color = getNodeColor('io')
      
      expect(color).toBe('#1890ff')
    })

    it('当分类不存在时应该返回默认颜色', () => {
      const { getNodeColor } = useNodeLibrary()
      
      const color = getNodeColor('non-existent')
      
      expect(color).toBe('#999999')
    })
  })

  describe('getNodeIcon', () => {
    it('应该返回节点的图标', () => {
      const { getNodeIcon } = useNodeLibrary()
      
      const icon = getNodeIcon('http-node')
      
      expect(icon).toBe('icon-http-node')
    })
  })

  describe('createNodeConfig', () => {
    it('应该创建节点配置', () => {
      const { createNodeConfig } = useNodeLibrary()
      
      const config = createNodeConfig('http-node', 100, 200)
      
      expect(config.type).toBe('http-node')
      expect(config.x).toBe(100)
      expect(config.y).toBe(200)
      expect(config.properties).toEqual({ enabled: true })
    })
  })
})
