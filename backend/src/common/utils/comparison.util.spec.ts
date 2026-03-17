import { compareValues, ConditionOperator } from './comparison.util';

describe('comparison.util', () => {
  describe('compareValues', () => {
    describe('数值比较 - 大于 (>)', () => {
      it('5 > 3 应返回 true', () => {
        expect(compareValues(5, 3, ConditionOperator.GT)).toBe(true);
        expect(compareValues(5, 3, '>')).toBe(true);
      });

      it('3 > 5 应返回 false', () => {
        expect(compareValues(3, 5, ConditionOperator.GT)).toBe(false);
        expect(compareValues(3, 5, '>')).toBe(false);
      });

      it('5 > 5 应返回 false', () => {
        expect(compareValues(5, 5, ConditionOperator.GT)).toBe(false);
      });

      it('字符串数字比较应正确工作', () => {
        expect(compareValues('10', '5', '>')).toBe(true);
        expect(compareValues('5', '10', '>')).toBe(false);
      });
    });

    describe('数值比较 - 小于 (<)', () => {
      it('3 < 5 应返回 true', () => {
        expect(compareValues(3, 5, ConditionOperator.LT)).toBe(true);
        expect(compareValues(3, 5, '<')).toBe(true);
      });

      it('5 < 3 应返回 false', () => {
        expect(compareValues(5, 3, ConditionOperator.LT)).toBe(false);
      });

      it('5 < 5 应返回 false', () => {
        expect(compareValues(5, 5, ConditionOperator.LT)).toBe(false);
      });
    });

    describe('数值比较 - 大于等于 (>=)', () => {
      it('5 >= 3 应返回 true', () => {
        expect(compareValues(5, 3, ConditionOperator.GTE)).toBe(true);
        expect(compareValues(5, 3, '>=')).toBe(true);
      });

      it('5 >= 5 应返回 true', () => {
        expect(compareValues(5, 5, ConditionOperator.GTE)).toBe(true);
      });

      it('3 >= 5 应返回 false', () => {
        expect(compareValues(3, 5, ConditionOperator.GTE)).toBe(false);
      });
    });

    describe('数值比较 - 小于等于 (<=)', () => {
      it('3 <= 5 应返回 true', () => {
        expect(compareValues(3, 5, ConditionOperator.LTE)).toBe(true);
        expect(compareValues(3, 5, '<=')).toBe(true);
      });

      it('5 <= 5 应返回 true', () => {
        expect(compareValues(5, 5, ConditionOperator.LTE)).toBe(true);
      });

      it('5 <= 3 应返回 false', () => {
        expect(compareValues(5, 3, ConditionOperator.LTE)).toBe(false);
      });
    });

    describe('数值比较 - 等于 (==)', () => {
      it('5 == 5 应返回 true', () => {
        expect(compareValues(5, 5, ConditionOperator.EQ)).toBe(true);
        expect(compareValues(5, 5, '==')).toBe(true);
      });

      it('5 == 3 应返回 false', () => {
        expect(compareValues(5, 3, ConditionOperator.EQ)).toBe(false);
      });

      it('字符串相等比较', () => {
        expect(compareValues('hello', 'hello', '==')).toBe(true);
        expect(compareValues('hello', 'world', '==')).toBe(false);
      });

      it('严格相等比较', () => {
        expect(compareValues(5, '5', '==')).toBe(false);
      });
    });

    describe('数值比较 - 不等于 (!=)', () => {
      it('5 != 3 应返回 true', () => {
        expect(compareValues(5, 3, ConditionOperator.NE)).toBe(true);
        expect(compareValues(5, 3, '!=')).toBe(true);
      });

      it('5 != 5 应返回 false', () => {
        expect(compareValues(5, 5, ConditionOperator.NE)).toBe(false);
      });

      it('字符串不等于比较', () => {
        expect(compareValues('hello', 'world', '!=')).toBe(true);
        expect(compareValues('hello', 'hello', '!=')).toBe(false);
      });
    });

    describe('包含检查', () => {
      it('字符串包含子字符串应返回 true', () => {
        expect(
          compareValues('hello world', 'world', ConditionOperator.CONTAINS),
        ).toBe(true);
        expect(compareValues('hello world', 'world', '包含')).toBe(true);
      });

      it('字符串不包含子字符串应返回 false', () => {
        expect(
          compareValues('hello world', 'foo', ConditionOperator.CONTAINS),
        ).toBe(false);
      });

      it('数组包含元素应返回 true', () => {
        expect(compareValues([1, 2, 3], 2, ConditionOperator.CONTAINS)).toBe(
          true,
        );
        expect(compareValues(['a', 'b', 'c'], 'b', '包含')).toBe(true);
      });

      it('数组不包含元素应返回 false', () => {
        expect(compareValues([1, 2, 3], 5, ConditionOperator.CONTAINS)).toBe(
          false,
        );
      });

      it('非字符串非数组包含检查应返回 false', () => {
        expect(compareValues(123, '1', ConditionOperator.CONTAINS)).toBe(false);
      });

      it('大小写敏感的包含检查', () => {
        expect(compareValues('Hello', 'hello', '包含')).toBe(false);
      });
    });

    describe('不包含检查', () => {
      it('字符串不包含子字符串应返回 true', () => {
        expect(
          compareValues('hello world', 'foo', ConditionOperator.NOT_CONTAINS),
        ).toBe(true);
        expect(compareValues('hello world', 'foo', '不包含')).toBe(true);
      });

      it('字符串包含子字符串应返回 false', () => {
        expect(
          compareValues('hello world', 'world', ConditionOperator.NOT_CONTAINS),
        ).toBe(false);
      });

      it('数组不包含元素应返回 true', () => {
        expect(
          compareValues([1, 2, 3], 5, ConditionOperator.NOT_CONTAINS),
        ).toBe(true);
        expect(compareValues(['a', 'b', 'c'], 'd', '不包含')).toBe(true);
      });

      it('数组包含元素应返回 false', () => {
        expect(
          compareValues([1, 2, 3], 2, ConditionOperator.NOT_CONTAINS),
        ).toBe(false);
      });

      it('非字符串非数组不包含检查应返回 true', () => {
        expect(compareValues(123, '1', ConditionOperator.NOT_CONTAINS)).toBe(
          true,
        );
      });
    });

    describe('空值检查 - is_empty', () => {
      it('null 应返回 true', () => {
        expect(compareValues(null, null, ConditionOperator.IS_EMPTY)).toBe(
          true,
        );
        expect(compareValues(null, null, 'is_empty')).toBe(true);
      });

      it('undefined 应返回 true', () => {
        expect(compareValues(undefined, null, ConditionOperator.IS_EMPTY)).toBe(
          true,
        );
      });

      it('空字符串应返回 true', () => {
        expect(compareValues('', null, ConditionOperator.IS_EMPTY)).toBe(true);
      });

      it('空数组应返回 true', () => {
        expect(compareValues([], null, ConditionOperator.IS_EMPTY)).toBe(true);
      });

      it('非空字符串应返回 false', () => {
        expect(compareValues('hello', null, ConditionOperator.IS_EMPTY)).toBe(
          false,
        );
      });

      it('非空数组应返回 false', () => {
        expect(compareValues([1, 2], null, ConditionOperator.IS_EMPTY)).toBe(
          false,
        );
      });

      it('数字 0 应返回 false', () => {
        expect(compareValues(0, null, ConditionOperator.IS_EMPTY)).toBe(false);
      });

      it('false 应返回 false', () => {
        expect(compareValues(false, null, ConditionOperator.IS_EMPTY)).toBe(
          false,
        );
      });
    });

    describe('空值检查 - is_not_empty', () => {
      it('null 应返回 false', () => {
        expect(compareValues(null, null, ConditionOperator.IS_NOT_EMPTY)).toBe(
          false,
        );
        expect(compareValues(null, null, 'is_not_empty')).toBe(false);
      });

      it('undefined 应返回 false', () => {
        expect(
          compareValues(undefined, null, ConditionOperator.IS_NOT_EMPTY),
        ).toBe(false);
      });

      it('空字符串应返回 false', () => {
        expect(compareValues('', null, ConditionOperator.IS_NOT_EMPTY)).toBe(
          false,
        );
      });

      it('空数组应返回 false', () => {
        expect(compareValues([], null, ConditionOperator.IS_NOT_EMPTY)).toBe(
          false,
        );
      });

      it('非空字符串应返回 true', () => {
        expect(
          compareValues('hello', null, ConditionOperator.IS_NOT_EMPTY),
        ).toBe(true);
      });

      it('非空数组应返回 true', () => {
        expect(
          compareValues([1, 2], null, ConditionOperator.IS_NOT_EMPTY),
        ).toBe(true);
      });

      it('数字 0 应返回 true', () => {
        expect(compareValues(0, null, ConditionOperator.IS_NOT_EMPTY)).toBe(
          true,
        );
      });

      it('false 应返回 true', () => {
        expect(compareValues(false, null, ConditionOperator.IS_NOT_EMPTY)).toBe(
          true,
        );
      });
    });

    describe('边界情况', () => {
      it('无效操作符应返回 false', () => {
        expect(compareValues(5, 3, 'invalid')).toBe(false);
      });

      it('NaN 比较应返回 false', () => {
        expect(compareValues(NaN, 5, '>')).toBe(false);
        expect(compareValues(5, NaN, '>')).toBe(false);
      });

      it('负数比较应正确工作', () => {
        expect(compareValues(-5, -3, '<')).toBe(true);
        expect(compareValues(-3, -5, '>')).toBe(true);
      });

      it('浮点数比较应正确工作', () => {
        expect(compareValues(3.14, 3.13, '>')).toBe(true);
        expect(compareValues(3.13, 3.14, '<')).toBe(true);
      });

      it('对象数组包含检查', () => {
        const obj = { id: 1 };
        const arr = [obj, { id: 2 }];
        expect(compareValues(arr, obj, '包含')).toBe(true);
      });
    });
  });
});
