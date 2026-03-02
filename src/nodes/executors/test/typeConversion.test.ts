import { describe, it, expect } from 'vitest'
import { DataType } from '@/types/model/node'
import { convertValueToType } from '@/nodes/executors/utils/helpers'

describe('convertValueToType', () => {
  describe('string 类型转换', () => {
    it('应将数字转换为字符串', () => {
      const result = convertValueToType(123, DataType.STRING)
      expect(result.value).toBe('123')
      expect(result.success).toBe(true)
      expect(result.wasConverted).toBe(true)
      expect(result.convertedType).toBe('string')
    })

    it('应将布尔值转换为字符串', () => {
      const result = convertValueToType(true, DataType.STRING)
      expect(result.value).toBe('true')
      expect(result.success).toBe(true)
      expect(result.wasConverted).toBe(true)
    })

    it('字符串类型应保持不变', () => {
      const result = convertValueToType('hello', DataType.STRING)
      expect(result.value).toBe('hello')
      expect(result.success).toBe(true)
      expect(result.wasConverted).toBe(false)
    })
  })

  describe('number 类型转换', () => {
    it('应将字符串数字转换为数字', () => {
      const result = convertValueToType('456', DataType.NUMBER)
      expect(result.value).toBe(456)
      expect(result.success).toBe(true)
      expect(result.wasConverted).toBe(true)
    })

    it('数字类型应保持不变', () => {
      const result = convertValueToType(789, DataType.NUMBER)
      expect(result.value).toBe(789)
      expect(result.success).toBe(true)
      expect(result.wasConverted).toBe(false)
    })

    it('无效数字字符串应返回0并标记失败', () => {
      const result = convertValueToType('abc', DataType.NUMBER)
      expect(result.value).toBe(0)
      expect(result.success).toBe(false)
      expect(result.wasConverted).toBe(true)
    })

    it('布尔值转换为数字', () => {
      const result = convertValueToType(true, DataType.NUMBER)
      expect(result.value).toBe(1)
      expect(result.success).toBe(true)
    })
  })

  describe('boolean 类型转换', () => {
    it('应将字符串 "true" 转换为 true', () => {
      const result = convertValueToType('true', DataType.BOOLEAN)
      expect(result.value).toBe(true)
      expect(result.success).toBe(true)
      expect(result.wasConverted).toBe(true)
    })

    it('应将字符串 "false" 转换为 false', () => {
      const result = convertValueToType('false', DataType.BOOLEAN)
      expect(result.value).toBe(false)
      expect(result.success).toBe(true)
    })

    it('布尔类型应保持不变', () => {
      const result = convertValueToType(true, DataType.BOOLEAN)
      expect(result.value).toBe(true)
      expect(result.success).toBe(true)
      expect(result.wasConverted).toBe(false)
    })

    it('其他字符串转换为布尔值', () => {
      const result = convertValueToType('hello', DataType.BOOLEAN)
      expect(result.value).toBe(false)
      expect(result.success).toBe(true)
    })
  })

  describe('object 类型转换', () => {
    it('对象类型应保持不变', () => {
      const obj = { a: 1 }
      const result = convertValueToType(obj, DataType.OBJECT)
      expect(result.value).toBe(obj)
      expect(result.success).toBe(true)
      expect(result.wasConverted).toBe(false)
    })

    it('应将 JSON 字符串解析为对象', () => {
      const result = convertValueToType('{"a":1}', DataType.OBJECT)
      expect(result.value).toEqual({ a: 1 })
      expect(result.success).toBe(true)
      expect(result.wasConverted).toBe(true)
    })

    it('无效 JSON 字符串应返回失败', () => {
      const result = convertValueToType('not json', DataType.OBJECT)
      expect(result.success).toBe(false)
    })
  })

  describe('array 类型转换', () => {
    it('数组类型应保持不变', () => {
      const arr = [1, 2, 3]
      const result = convertValueToType(arr, DataType.ARRAY)
      expect(result.value).toBe(arr)
      expect(result.success).toBe(true)
      expect(result.wasConverted).toBe(false)
    })

    it('应将 JSON 字符串解析为数组', () => {
      const result = convertValueToType('[1,2,3]', DataType.ARRAY)
      expect(result.value).toEqual([1, 2, 3])
      expect(result.success).toBe(true)
      expect(result.wasConverted).toBe(true)
    })
  })

  describe('any 类型', () => {
    it('any 类型不应进行转换', () => {
      const result = convertValueToType(123, DataType.ANY)
      expect(result.value).toBe(123)
      expect(result.wasConverted).toBe(false)
    })
  })

  describe('null 和 undefined', () => {
    it('null 值应保持不变', () => {
      const result = convertValueToType(null, DataType.STRING)
      expect(result.value).toBe(null)
      expect(result.success).toBe(true)
      expect(result.wasConverted).toBe(false)
    })

    it('undefined 值应保持不变', () => {
      const result = convertValueToType(undefined, DataType.STRING)
      expect(result.value).toBe(undefined)
      expect(result.success).toBe(true)
      expect(result.wasConverted).toBe(false)
    })
  })
})
