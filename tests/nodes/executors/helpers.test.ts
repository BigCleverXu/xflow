import { describe, it, expect, vi, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import {
  getNodeText,
  getNestedValue,
  convertToType,
  convertValueToType,
  getNodeLabel,
} from '@/nodes/executors/utils/helpers'
import { DataType } from '@/types/model/node'

vi.mock('@/stores/execution', () => ({
  useExecutionStore: vi.fn(() => ({
    getNodeOutput: vi.fn(),
  })),
}))

vi.mock('@/stores/flow', () => ({
  useFlowStore: vi.fn(() => ({
    getNodeById: vi.fn((id) => {
      if (id === 'node-1') {
        return { id: 'node-1', text: 'HTTP请求' }
      }
      return undefined
    }),
  })),
}))

describe('helpers', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  describe('getNodeText', () => {
    it('应该返回节点文本', () => {
      const context = {
        nodeText: 'HTTP请求',
        nodeId: 'node-1',
      } as any

      expect(getNodeText(context)).toBe('HTTP请求')
    })

    it('当没有nodeText时应该返回nodeId', () => {
      const context = {
        nodeId: 'node-1',
      } as any

      expect(getNodeText(context)).toBe('node-1')
    })
  })

  describe('getNestedValue', () => {
    it('应该获取嵌套属性值', () => {
      const obj = { a: { b: { c: 'value' } } }
      expect(getNestedValue(obj, 'a.b.c')).toBe('value')
    })

    it('应该返回对象本身当路径为空时', () => {
      const obj = { a: 1 }
      expect(getNestedValue(obj, '')).toBe(obj)
    })

    it('应该返回undefined当路径不存在时', () => {
      const obj = { a: 1 }
      expect(getNestedValue(obj, 'b.c')).toBeUndefined()
    })

    it('应该处理null和undefined', () => {
      expect(getNestedValue(null, 'a')).toBeUndefined()
      expect(getNestedValue(undefined, 'a')).toBeUndefined()
    })
  })

  describe('convertToType', () => {
    it('应该转换为布尔值', () => {
      expect(convertToType('true', 'boolean')).toBe(true)
      expect(convertToType('false', 'boolean')).toBe(false)
      expect(convertToType(true, 'boolean')).toBe(true)
    })

    it('应该转换为数字', () => {
      expect(convertToType('123', 'number')).toBe(123)
      expect(convertToType(123, 'number')).toBe(123)
    })

    it('应该转换为字符串', () => {
      expect(convertToType(123, 'string')).toBe('123')
      expect(convertToType(true, 'string')).toBe('true')
    })

    it('应该处理null和undefined', () => {
      expect(convertToType(null, 'string')).toBeNull()
      expect(convertToType(undefined, 'string')).toBeUndefined()
    })
  })

  describe('convertValueToType', () => {
    it('应该处理ANY类型', () => {
      const result = convertValueToType('test', DataType.ANY)
      expect(result.success).toBe(true)
      expect(result.wasConverted).toBe(false)
    })

    it('应该转换为STRING类型', () => {
      const result = convertValueToType(123, DataType.STRING)
      expect(result.success).toBe(true)
      expect(result.value).toBe('123')
      expect(result.wasConverted).toBe(true)
    })

    it('应该转换为NUMBER类型', () => {
      const result = convertValueToType('123', DataType.NUMBER)
      expect(result.success).toBe(true)
      expect(result.value).toBe(123)
    })

    it('应该处理无效数字转换', () => {
      const result = convertValueToType('abc', DataType.NUMBER)
      expect(result.success).toBe(false)
    })

    it('应该转换为BOOLEAN类型', () => {
      const result = convertValueToType('true', DataType.BOOLEAN)
      expect(result.success).toBe(true)
      expect(result.value).toBe(true)
    })

    it('应该转换为OBJECT类型', () => {
      const result = convertValueToType('{"key":"value"}', DataType.OBJECT)
      expect(result.success).toBe(true)
      expect(result.value).toEqual({ key: 'value' })
    })

    it('应该处理无效JSON', () => {
      const result = convertValueToType('invalid json', DataType.OBJECT)
      expect(result.success).toBe(false)
    })

    it('应该处理null和undefined', () => {
      const nullResult = convertValueToType(null, DataType.STRING)
      expect(nullResult.value).toBeNull()

      const undefinedResult = convertValueToType(undefined, DataType.STRING)
      expect(undefinedResult.value).toBeUndefined()
    })
  })

  describe('getNodeLabel', () => {
    it('应该返回节点标签', async () => {
      const label = getNodeLabel('node-1')
      expect(label).toContain('HTTP请求')
    })

    it('当节点不存在时应该返回nodeId', async () => {
      const label = getNodeLabel('non-existent')
      expect(label).toBe('non-existent')
    })
  })
})
