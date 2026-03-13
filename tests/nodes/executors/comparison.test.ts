import { describe, it, expect, vi, beforeEach } from 'vitest'
import { ConditionOperator } from '@/types/model/node'
import {
  compareValues,
  compareWithOperator,
} from '@/nodes/executors/utils/comparison'

describe('comparison', () => {
  describe('compareValues', () => {
    describe('数值比较', () => {
      it('应该正确比较大于', () => {
        expect(compareValues(10, 5, ConditionOperator.GT)).toBe(true)
        expect(compareValues(5, 10, ConditionOperator.GT)).toBe(false)
      })

      it('应该正确比较小于', () => {
        expect(compareValues(5, 10, ConditionOperator.LT)).toBe(true)
        expect(compareValues(10, 5, ConditionOperator.LT)).toBe(false)
      })

      it('应该正确比较大于等于', () => {
        expect(compareValues(10, 10, ConditionOperator.GTE)).toBe(true)
        expect(compareValues(10, 5, ConditionOperator.GTE)).toBe(true)
        expect(compareValues(5, 10, ConditionOperator.GTE)).toBe(false)
      })

      it('应该正确比较小于等于', () => {
        expect(compareValues(10, 10, ConditionOperator.LTE)).toBe(true)
        expect(compareValues(5, 10, ConditionOperator.LTE)).toBe(true)
        expect(compareValues(10, 5, ConditionOperator.LTE)).toBe(false)
      })
    })

    describe('相等比较', () => {
      it('应该正确比较相等', () => {
        expect(compareValues('test', 'test', ConditionOperator.EQ)).toBe(true)
        expect(compareValues('test', 'other', ConditionOperator.EQ)).toBe(false)
      })

      it('应该正确比较不相等', () => {
        expect(compareValues('test', 'other', ConditionOperator.NE)).toBe(true)
        expect(compareValues('test', 'test', ConditionOperator.NE)).toBe(false)
      })
    })

    describe('包含比较', () => {
      it('应该正确检查字符串包含', () => {
        expect(
          compareValues('hello world', 'world', ConditionOperator.CONTAINS),
        ).toBe(true)
        expect(
          compareValues('hello world', 'foo', ConditionOperator.CONTAINS),
        ).toBe(false)
      })

      it('应该正确检查数组包含', () => {
        expect(compareValues([1, 2, 3], 2, ConditionOperator.CONTAINS)).toBe(
          true,
        )
        expect(compareValues([1, 2, 3], 4, ConditionOperator.CONTAINS)).toBe(
          false,
        )
      })

      it('应该正确检查不包含', () => {
        expect(
          compareValues('hello world', 'foo', ConditionOperator.NOT_CONTAINS),
        ).toBe(true)
        expect(
          compareValues('hello world', 'world', ConditionOperator.NOT_CONTAINS),
        ).toBe(false)
      })
    })

    describe('空值检查', () => {
      it('应该正确检查空值', () => {
        expect(compareValues(null, null, ConditionOperator.IS_EMPTY)).toBe(true)
        expect(compareValues(undefined, null, ConditionOperator.IS_EMPTY)).toBe(
          true,
        )
        expect(compareValues('', null, ConditionOperator.IS_EMPTY)).toBe(true)
        expect(compareValues([], null, ConditionOperator.IS_EMPTY)).toBe(true)
        expect(compareValues('test', null, ConditionOperator.IS_EMPTY)).toBe(
          false,
        )
      })

      it('应该正确检查非空值', () => {
        expect(
          compareValues('test', null, ConditionOperator.IS_NOT_EMPTY),
        ).toBe(true)
        expect(compareValues([1], null, ConditionOperator.IS_NOT_EMPTY)).toBe(
          true,
        )
        expect(compareValues(null, null, ConditionOperator.IS_NOT_EMPTY)).toBe(
          false,
        )
        expect(compareValues('', null, ConditionOperator.IS_NOT_EMPTY)).toBe(
          false,
        )
      })
    })
  })

  describe('compareWithOperator', () => {
    it('应该返回带错误信息的结果', () => {
      const result = compareWithOperator(10, 5, ConditionOperator.GT)
      expect(result.result).toBe(true)
      expect(result.error).toBeUndefined()
    })

    it('应该处理无效数字比较', () => {
      const result = compareWithOperator('abc', 5, ConditionOperator.GT)
      expect(result.result).toBe(false)
    })

    it('应该正确处理字符串包含', () => {
      const result = compareWithOperator(
        'hello world',
        'world',
        ConditionOperator.CONTAINS,
      )
      expect(result.result).toBe(true)
    })

    it('应该正确处理数组包含', () => {
      const result = compareWithOperator(
        [1, 2, 3],
        2,
        ConditionOperator.CONTAINS,
      )
      expect(result.result).toBe(true)
    })
  })
})
