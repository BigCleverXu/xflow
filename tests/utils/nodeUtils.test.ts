import { describe, it, expect } from 'vitest'
import {
  getNodeText,
  getEditorLanguage,
  getNodeColorByType,
} from '@/utils/nodeUtils'

vi.mock('@/config/colors', () => ({
  NODE_COLORS: {
    logic: { stroke: '#52c41a' },
    output: { stroke: '#1890ff' },
    custom: { stroke: '#999999' },
  },
}))

describe('nodeUtils', () => {
  describe('getNodeText', () => {
    it('应该返回节点的文本（字符串形式）', () => {
      const node = { text: 'HTTP请求' }
      expect(getNodeText(node)).toBe('HTTP请求')
    })

    it('应该返回节点的文本（对象形式）', () => {
      const node = { text: { value: '条件判断' } }
      expect(getNodeText(node)).toBe('条件判断')
    })

    it('当节点为null时应该返回默认文本', () => {
      expect(getNodeText(null)).toBe('节点')
    })

    it('当节点没有text属性时应该返回默认文本', () => {
      const node = { id: 'node-1' }
      expect(getNodeText(node)).toBe('节点')
    })
  })

  describe('getEditorLanguage', () => {
    it('应该返回javascript语言', () => {
      expect(getEditorLanguage('function')).toBe('javascript')
    })

    it('应该返回json语言', () => {
      expect(getEditorLanguage('headers')).toBe('json')
      expect(getEditorLanguage('body')).toBe('json')
      expect(getEditorLanguage('data')).toBe('json')
      expect(getEditorLanguage('cases')).toBe('json')
      expect(getEditorLanguage('payload')).toBe('json')
    })

    it('应该返回sql语言', () => {
      expect(getEditorLanguage('query')).toBe('sql')
    })

    it('应该返回mustache语言', () => {
      expect(getEditorLanguage('template')).toBe('mustache')
    })

    it('对于未知字段应该返回plaintext', () => {
      expect(getEditorLanguage('unknown')).toBe('plaintext')
    })
  })

  describe('getNodeColorByType', () => {
    it('应该返回逻辑节点的颜色', () => {
      expect(getNodeColorByType('logic-node')).toBe('#52c41a')
      expect(getNodeColorByType('condition-logic')).toBe('#52c41a')
    })

    it('应该返回输出节点的颜色', () => {
      expect(getNodeColorByType('output-node')).toBe('#1890ff')
    })

    it('应该返回自定义节点的颜色', () => {
      expect(getNodeColorByType('http-node')).toBe('#999999')
      expect(getNodeColorByType('custom-node')).toBe('#999999')
    })
  })
})
