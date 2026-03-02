import { describe, it, expect } from 'vitest'
import { DataType } from '@/types/model/node'
import { shouldConvertType, getConvertedType } from '@/utils/typeConversion'

describe('typeConversion', () => {
  describe('shouldConvertType', () => {
    it('should return true when converting from number to string', () => {
      expect(shouldConvertType(DataType.NUMBER, DataType.STRING)).toBe(true)
    })

    it('should return true when converting from string to number', () => {
      expect(shouldConvertType(DataType.STRING, DataType.NUMBER)).toBe(true)
    })

    it('should return true when converting from string to boolean', () => {
      expect(shouldConvertType(DataType.STRING, DataType.BOOLEAN)).toBe(true)
    })

    it('should return true when converting from number to boolean', () => {
      expect(shouldConvertType(DataType.NUMBER, DataType.BOOLEAN)).toBe(true)
    })

    it('should return true when converting from boolean to string', () => {
      expect(shouldConvertType(DataType.BOOLEAN, DataType.STRING)).toBe(true)
    })

    it('should return true when converting from boolean to number', () => {
      expect(shouldConvertType(DataType.BOOLEAN, DataType.NUMBER)).toBe(true)
    })

    it('should return false when types are the same', () => {
      expect(shouldConvertType(DataType.STRING, DataType.STRING)).toBe(false)
      expect(shouldConvertType(DataType.NUMBER, DataType.NUMBER)).toBe(false)
      expect(shouldConvertType(DataType.BOOLEAN, DataType.BOOLEAN)).toBe(false)
    })

    it('should return false when source type is any', () => {
      expect(shouldConvertType(DataType.STRING, DataType.ANY)).toBe(false)
      expect(shouldConvertType(DataType.NUMBER, DataType.ANY)).toBe(false)
    })

    it('should return false when source type is object', () => {
      expect(shouldConvertType(DataType.STRING, DataType.OBJECT)).toBe(false)
      expect(shouldConvertType(DataType.NUMBER, DataType.OBJECT)).toBe(false)
    })

    it('should return false when source type is array', () => {
      expect(shouldConvertType(DataType.STRING, DataType.ARRAY)).toBe(false)
      expect(shouldConvertType(DataType.NUMBER, DataType.ARRAY)).toBe(false)
    })

    it('should return false when source type is null', () => {
      expect(shouldConvertType(DataType.STRING, DataType.NULL)).toBe(false)
    })

    it('should return false when source type is undefined', () => {
      expect(shouldConvertType(DataType.STRING, DataType.UNDEFINED)).toBe(false)
    })

    it('should return false when current type is object', () => {
      expect(shouldConvertType(DataType.OBJECT, DataType.STRING)).toBe(false)
    })

    it('should return false when current type is array', () => {
      expect(shouldConvertType(DataType.ARRAY, DataType.STRING)).toBe(false)
    })

    it('should return false when either type is null or undefined', () => {
      expect(shouldConvertType(null as any, DataType.STRING)).toBe(false)
      expect(shouldConvertType(DataType.STRING, null as any)).toBe(false)
      expect(shouldConvertType(undefined as any, DataType.STRING)).toBe(false)
      expect(shouldConvertType(DataType.STRING, undefined as any)).toBe(false)
    })
  })

  describe('getConvertedType', () => {
    it('should return source type when conversion is needed', () => {
      expect(getConvertedType(DataType.NUMBER, DataType.STRING)).toBe(DataType.STRING)
      expect(getConvertedType(DataType.STRING, DataType.NUMBER)).toBe(DataType.NUMBER)
      expect(getConvertedType(DataType.STRING, DataType.BOOLEAN)).toBe(DataType.BOOLEAN)
    })

    it('should return null when conversion is not needed', () => {
      expect(getConvertedType(DataType.STRING, DataType.STRING)).toBe(null)
      expect(getConvertedType(DataType.NUMBER, DataType.ANY)).toBe(null)
      expect(getConvertedType(DataType.STRING, DataType.OBJECT)).toBe(null)
    })
  })
})
