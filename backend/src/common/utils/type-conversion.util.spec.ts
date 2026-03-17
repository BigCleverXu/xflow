import { convertToType } from './type-conversion.util';

describe('type-conversion.util', () => {
  describe('convertToType', () => {
    describe('转换为 boolean', () => {
      it('字符串 "true" 应转换为布尔值 true', () => {
        expect(convertToType('true', 'boolean')).toBe(true);
      });

      it('字符串 "false" 应转换为布尔值 false', () => {
        expect(convertToType('false', 'boolean')).toBe(false);
      });

      it('已是布尔值 true 应直接返回', () => {
        expect(convertToType(true, 'boolean')).toBe(true);
      });

      it('已是布尔值 false 应直接返回', () => {
        expect(convertToType(false, 'boolean')).toBe(false);
      });

      it('非 "true"/"false" 字符串应返回原值', () => {
        expect(convertToType('yes', 'boolean')).toBe('yes');
      });

      it('数字应返回原值', () => {
        expect(convertToType(1, 'boolean')).toBe(1);
        expect(convertToType(0, 'boolean')).toBe(0);
      });

      it('对象应返回原值', () => {
        const obj = { a: 1 };
        expect(convertToType(obj, 'boolean')).toBe(obj);
      });
    });

    describe('转换为 number', () => {
      it('字符串数字应转换为数字', () => {
        expect(convertToType('42', 'number')).toBe(42);
      });

      it('字符串浮点数应转换为数字', () => {
        expect(convertToType('3.14', 'number')).toBe(3.14);
      });

      it('字符串负数应转换为数字', () => {
        expect(convertToType('-10', 'number')).toBe(-10);
      });

      it('字符串零应转换为数字', () => {
        expect(convertToType('0', 'number')).toBe(0);
      });

      it('已是数字应直接返回', () => {
        expect(convertToType(100, 'number')).toBe(100);
      });

      it('无效数字字符串应返回原值', () => {
        expect(convertToType('abc', 'number')).toBe('abc');
      });

      it('非数字字符串应返回原值', () => {
        expect(convertToType('hello', 'number')).toBe('hello');
      });

      it('空字符串应返回原值', () => {
        expect(convertToType('', 'number')).toBe('');
      });

      it('对象应返回原值', () => {
        const obj = { a: 1 };
        expect(convertToType(obj, 'number')).toBe(obj);
      });
    });

    describe('转换为 string', () => {
      it('数字应转换为字符串', () => {
        expect(convertToType(42, 'string')).toBe('42');
      });

      it('布尔值 true 应转换为字符串', () => {
        expect(convertToType(true, 'string')).toBe('true');
      });

      it('布尔值 false 应转换为字符串', () => {
        expect(convertToType(false, 'string')).toBe('false');
      });

      it('已是字符串应直接返回', () => {
        expect(convertToType('hello', 'string')).toBe('hello');
      });

      it('浮点数应转换为字符串', () => {
        expect(convertToType(3.14, 'string')).toBe('3.14');
      });

      it('零应转换为字符串', () => {
        expect(convertToType(0, 'string')).toBe('0');
      });

      it('负数应转换为字符串', () => {
        expect(convertToType(-5, 'string')).toBe('-5');
      });

      it('对象应转换为字符串', () => {
        expect(convertToType({}, 'string')).toBe('[object Object]');
      });

      it('数组应转换为字符串', () => {
        expect(convertToType([1, 2, 3], 'string')).toBe('1,2,3');
      });
    });

    describe('null/undefined 值处理', () => {
      it('null 值转换为 boolean 应返回 null', () => {
        expect(convertToType(null, 'boolean')).toBeNull();
      });

      it('null 值转换为 number 应返回 null', () => {
        expect(convertToType(null, 'number')).toBeNull();
      });

      it('null 值转换为 string 应返回 null', () => {
        expect(convertToType(null, 'string')).toBeNull();
      });

      it('undefined 值转换为 boolean 应返回 undefined', () => {
        expect(convertToType(undefined, 'boolean')).toBeUndefined();
      });

      it('undefined 值转换为 number 应返回 undefined', () => {
        expect(convertToType(undefined, 'number')).toBeUndefined();
      });

      it('undefined 值转换为 string 应返回 undefined', () => {
        expect(convertToType(undefined, 'string')).toBeUndefined();
      });
    });

    describe('边界情况', () => {
      it('非常大的数字字符串应正确转换', () => {
        expect(convertToType('999999999999', 'number')).toBe(999999999999);
      });

      it('科学计数法字符串应正确转换', () => {
        expect(convertToType('1e5', 'number')).toBe(100000);
      });

      it('大写 TRUE 字符串应返回原值', () => {
        expect(convertToType('TRUE', 'boolean')).toBe('TRUE');
      });

      it('大写 FALSE 字符串应返回原值', () => {
        expect(convertToType('FALSE', 'boolean')).toBe('FALSE');
      });

      it('带空格的字符串数字不应转换', () => {
        expect(convertToType(' 42 ', 'number')).toBe(' 42 ');
      });
    });
  });
});
