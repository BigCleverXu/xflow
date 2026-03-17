import { describe, it, expect } from 'vitest'
import { DataType } from '@/types/model/node'
import { shouldConvertType } from '@/utils/typeConversion'

describe('类型转换', () => {
  describe('shouldConvertType', () => {
    it('从 number 转换为 string 时应该返回 true', () => {
      expect(shouldConvertType(DataType.NUMBER, DataType.STRING)).toBe(true)
    })

    it('从 string 转换为 number 时应该返回 true', () => {
      expect(shouldConvertType(DataType.STRING, DataType.NUMBER)).toBe(true)
    })

    it('从 string 转换为 boolean 时应该返回 true', () => {
      expect(shouldConvertType(DataType.STRING, DataType.BOOLEAN)).toBe(true)
    })

    it('从 number 转换为 boolean 时应该返回 true', () => {
      expect(shouldConvertType(DataType.NUMBER, DataType.BOOLEAN)).toBe(true)
    })

    it('从 boolean 转换为 string 时应该返回 true', () => {
      expect(shouldConvertType(DataType.BOOLEAN, DataType.STRING)).toBe(true)
    })

    it('从 boolean 转换为 number 时应该返回 true', () => {
      expect(shouldConvertType(DataType.BOOLEAN, DataType.NUMBER)).toBe(true)
    })

    it('类型相同时应该返回 false', () => {
      expect(shouldConvertType(DataType.STRING, DataType.STRING)).toBe(false)
      expect(shouldConvertType(DataType.NUMBER, DataType.NUMBER)).toBe(false)
      expect(shouldConvertType(DataType.BOOLEAN, DataType.BOOLEAN)).toBe(false)
      expect(shouldConvertType(DataType.OBJECT, DataType.OBJECT)).toBe(false)
      expect(shouldConvertType(DataType.ARRAY, DataType.ARRAY)).toBe(false)
    })

    it('源类型为 any 时应该返回 false', () => {
      expect(shouldConvertType(DataType.STRING, DataType.ANY)).toBe(false)
      expect(shouldConvertType(DataType.NUMBER, DataType.ANY)).toBe(false)
    })

    it('源类型为 object 时应该返回 true', () => {
      expect(shouldConvertType(DataType.STRING, DataType.OBJECT)).toBe(true)
      expect(shouldConvertType(DataType.NUMBER, DataType.OBJECT)).toBe(true)
    })

    it('源类型为 array 时应该返回 true', () => {
      expect(shouldConvertType(DataType.STRING, DataType.ARRAY)).toBe(true)
      expect(shouldConvertType(DataType.NUMBER, DataType.ARRAY)).toBe(true)
    })

    it('源类型为 null 时应该返回 false', () => {
      expect(shouldConvertType(DataType.STRING, DataType.NULL)).toBe(false)
    })

    it('源类型为 undefined 时应该返回 false', () => {
      expect(shouldConvertType(DataType.STRING, DataType.UNDEFINED)).toBe(false)
    })

    it('当前类型为 object 且源类型不同时应该返回 true', () => {
      expect(shouldConvertType(DataType.OBJECT, DataType.STRING)).toBe(true)
      expect(shouldConvertType(DataType.OBJECT, DataType.NUMBER)).toBe(true)
      expect(shouldConvertType(DataType.OBJECT, DataType.ARRAY)).toBe(true)
    })

    it('当前类型为 array 且源类型不同时应该返回 true', () => {
      expect(shouldConvertType(DataType.ARRAY, DataType.STRING)).toBe(true)
      expect(shouldConvertType(DataType.ARRAY, DataType.NUMBER)).toBe(true)
      expect(shouldConvertType(DataType.ARRAY, DataType.OBJECT)).toBe(true)
    })

    it('任一类型为 null 或 undefined 时应该返回 false', () => {
      expect(shouldConvertType(null as any, DataType.STRING)).toBe(false)
      expect(shouldConvertType(DataType.STRING, null as any)).toBe(false)
      expect(shouldConvertType(undefined as any, DataType.STRING)).toBe(false)
      expect(shouldConvertType(DataType.STRING, undefined as any)).toBe(false)
    })

    it('从基本类型转换为 object 时应该返回 true', () => {
      expect(shouldConvertType(DataType.STRING, DataType.OBJECT)).toBe(true)
      expect(shouldConvertType(DataType.NUMBER, DataType.OBJECT)).toBe(true)
      expect(shouldConvertType(DataType.BOOLEAN, DataType.OBJECT)).toBe(true)
    })

    it('从基本类型转换为 array 时应该返回 true', () => {
      expect(shouldConvertType(DataType.STRING, DataType.ARRAY)).toBe(true)
      expect(shouldConvertType(DataType.NUMBER, DataType.ARRAY)).toBe(true)
      expect(shouldConvertType(DataType.BOOLEAN, DataType.ARRAY)).toBe(true)
    })

    it('从 object 转换为基本类型时应该返回 true', () => {
      expect(shouldConvertType(DataType.OBJECT, DataType.STRING)).toBe(true)
      expect(shouldConvertType(DataType.OBJECT, DataType.NUMBER)).toBe(true)
      expect(shouldConvertType(DataType.OBJECT, DataType.BOOLEAN)).toBe(true)
    })

    it('从 array 转换为基本类型时应该返回 true', () => {
      expect(shouldConvertType(DataType.ARRAY, DataType.STRING)).toBe(true)
      expect(shouldConvertType(DataType.ARRAY, DataType.NUMBER)).toBe(true)
      expect(shouldConvertType(DataType.ARRAY, DataType.BOOLEAN)).toBe(true)
    })

    it('在 object 和 array 之间转换时应该返回 true', () => {
      expect(shouldConvertType(DataType.OBJECT, DataType.ARRAY)).toBe(true)
      expect(shouldConvertType(DataType.ARRAY, DataType.OBJECT)).toBe(true)
    })
  })
})
