import { describe, it, expect } from 'vitest'
import {
  filterNodeIdFromInputData,
  sanitizeInputDataForLog
} from '@/utils/logFilterUtils'

describe('logFilterUtils', () => {
  describe('filterNodeIdFromInputData', () => {
    describe('null/undefined 输入', () => {
      it('应返回 null 当输入为 null', () => {
        expect(filterNodeIdFromInputData(null)).toBe(null)
      })

      it('应返回 undefined 当输入为 undefined', () => {
        expect(filterNodeIdFromInputData(undefined)).toBe(undefined)
      })
    })

    describe('数组输入', () => {
      it('应正确处理空数组', () => {
        expect(filterNodeIdFromInputData([])).toEqual([])
      })

      it('应正确处理包含对象的数组', () => {
        const input = [
          { name: 'test1' },
          { '开始节点(node_1)的name属性': 'node1' }
        ]
        const result = filterNodeIdFromInputData(input)
        expect(result).toEqual([{ name: 'test1' }, { '[开始节点] name': 'node1' }])
      })

      it('应正确处理嵌套数组', () => {
        const input = [
          [{ '节点(node_1)的value属性': 123 }]
        ]
        const result = filterNodeIdFromInputData(input)
        expect(result).toEqual([[{ '[节点] value': 123 }]])
      })
    })

    describe('包含节点ID引用的输入数据', () => {
      it('应过滤节点ID但保留节点名称（带括号格式的ID）', () => {
        const input = {
          '开始节点(node_123)的name属性': 'start_node',
          '结束节点(node_456)的value属性': 100
        }
        const result = filterNodeIdFromInputData(input)
        expect(result).toEqual({
          '[开始节点] name': 'start_node',
          '[结束节点] value': 100
        })
      })

      it('应处理不带括号的节点引用（也保留节点名称）', () => {
        const input = {
          '开始节点的name属性': 'start_node',
          '结束节点的value属性': 100
        }
        const result = filterNodeIdFromInputData(input)
        expect(result).toEqual({
          '[开始节点] name': 'start_node',
          '[结束节点] value': 100
        })
      })

      it('应处理混合节点ID引用和普通键', () => {
        const input = {
          '条件节点(node_cond)的condition属性': 'x > 5',
          '输出节点(node_out)的name属性': 'result',
          normalKey: 'normalValue'
        }
        const result = filterNodeIdFromInputData(input)
        expect(result).toEqual({
          '[条件节点] condition': 'x > 5',
          '[输出节点] name': 'result',
          normalKey: 'normalValue'
        })
      })
    })

    describe('不包含节点ID引用的普通输入数据', () => {
      it('应保持普通对象不变', () => {
        const input = {
          name: 'test',
          value: 123,
          active: true
        }
        const result = filterNodeIdFromInputData(input)
        expect(result).toEqual(input)
      })

      it('应处理只包含固定值的对象', () => {
        const input = {
          固定值: 'static_value'
        }
        const result = filterNodeIdFromInputData(input)
        expect(result).toEqual({ 固定值: 'static_value' })
      })
    })

    describe('嵌套对象', () => {
      it('应正确处理嵌套对象', () => {
        const input = {
          outer: {
            '内层节点(node_nested)的name属性': 'nested_node',
            innerKey: 'innerValue'
          }
        }
        const result = filterNodeIdFromInputData(input)
        expect(result).toEqual({
          outer: {
            '[内层节点] name': 'nested_node',
            innerKey: 'innerValue'
          }
        })
      })

      it('应处理多层嵌套', () => {
        const input = {
          level1: {
            level2: {
              '深层节点(node_deep)的value属性': 42
            }
          }
        }
        const result = filterNodeIdFromInputData(input)
        expect(result).toEqual({
          level1: {
            level2: {
              '[深层节点] value': 42
            }
          }
        })
      })

      it('应过滤空对象', () => {
        const input = {
          '空节点(node_empty)的属性': {}
        }
        const result = filterNodeIdFromInputData(input)
        expect(result).toEqual({})
      })
    })

    describe('边界情况', () => {
      it('应处理原始类型值', () => {
        expect(filterNodeIdFromInputData('string')).toBe('string')
        expect(filterNodeIdFromInputData(123)).toBe(123)
        expect(filterNodeIdFromInputData(true)).toBe(true)
      })

      it('应处理空对象', () => {
        expect(filterNodeIdFromInputData({})).toEqual({})
      })
    })
  })

  describe('sanitizeInputDataForLog', () => {
    describe('null/undefined 输入', () => {
      it('应返回 null 当输入为 null', () => {
        expect(sanitizeInputDataForLog(null)).toBe(null)
      })

      it('应返回 undefined 当输入为 undefined', () => {
        expect(sanitizeInputDataForLog(undefined)).toBe(undefined)
      })
    })

    describe('数组输入', () => {
      it('应正确处理空数组', () => {
        expect(sanitizeInputDataForLog([])).toEqual([])
      })

      it('应正确处理包含对象的数组', () => {
        const input = [
          { 固定值: 'test1' },
          { 数据源: { '开始节点(node_1)的name属性': 'node1' } }
        ]
        const result = sanitizeInputDataForLog(input)
        expect(result).toEqual([
          { 固定值: 'test1' },
          { '数据源:[开始节点] name': 'node1' }
        ])
      })
    })

    describe('包含节点ID引用的输入数据', () => {
      it('应正确转换节点ID引用格式并保留节点名称', () => {
        const input = {
          数据源: {
            '开始节点(node_123)的name属性': 'start'
          }
        }
        const result = sanitizeInputDataForLog(input)
        expect(result).toEqual({
          '数据源:[开始节点] name': 'start'
        })
      })

      it('应处理单个键值对', () => {
        const input = {
          数据源: {
            '节点A(node_a)的value属性': 100
          }
        }
        const result = sanitizeInputDataForLog(input)
        expect(result).toEqual({
          '数据源:[节点A] value': 100
        })
      })

      it('应保留非节点ID引用的数据源', () => {
        const input = {
          数据源: {
            normalKey: 'value'
          }
        }
        const result = sanitizeInputDataForLog(input)
        expect(result).toEqual({
          数据源: {
            normalKey: 'value'
          }
        })
      })
    })

    describe('不包含节点ID引用的普通输入数据', () => {
      it('应保持普通对象基本不变', () => {
        const input = {
          name: 'test',
          value: 123
        }
        const result = sanitizeInputDataForLog(input)
        expect(result).toEqual({
          name: 'test',
          value: 123
        })
      })

      it('应保留固定值', () => {
        const input = {
          固定值: 'static'
        }
        const result = sanitizeInputDataForLog(input)
        expect(result).toEqual({ 固定值: 'static' })
      })
    })

    describe('嵌套对象', () => {
      it('应正确处理嵌套结构', () => {
        const input = {
          outer: {
            inner: {
              '嵌套节点(node_nest)的value属性': 50
            }
          }
        }
        const result = sanitizeInputDataForLog(input)
        expect(result).toEqual({
          outer: {
            'inner:[嵌套节点] value': 50
          }
        })
      })
    })

    describe('边界情况', () => {
      it('应处理原始类型值', () => {
        expect(sanitizeInputDataForLog('string')).toBe('string')
        expect(sanitizeInputDataForLog(123)).toBe(123)
        expect(sanitizeInputDataForLog(false)).toBe(false)
      })

      it('应处理空对象', () => {
        expect(sanitizeInputDataForLog({})).toEqual({})
      })
    })
  })
})
