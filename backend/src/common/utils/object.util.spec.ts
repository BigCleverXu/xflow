import { getNestedValue } from './object.util';

describe('object.util', () => {
  describe('getNestedValue', () => {
    describe('简单路径访问', () => {
      it('应该正确获取一级属性值', () => {
        const obj = { name: 'John' };
        expect(getNestedValue(obj, 'name')).toBe('John');
      });

      it('应该正确获取二级嵌套属性值', () => {
        const obj = { user: { name: 'John' } };
        expect(getNestedValue(obj, 'user.name')).toBe('John');
      });

      it('应该正确获取多级嵌套属性值', () => {
        const obj = { user: { profile: { address: { city: 'Beijing' } } } };
        expect(getNestedValue(obj, 'user.profile.address.city')).toBe(
          'Beijing',
        );
      });
    });

    describe('数组索引访问', () => {
      it('应该正确获取数组第一个元素', () => {
        const obj = { items: ['a', 'b', 'c'] };
        expect(getNestedValue(obj, 'items[0]')).toBe('a');
      });

      it('应该正确获取数组中间元素', () => {
        const obj = { items: ['a', 'b', 'c'] };
        expect(getNestedValue(obj, 'items[1]')).toBe('b');
      });

      it('应该正确获取数组最后一个元素', () => {
        const obj = { items: ['a', 'b', 'c'] };
        expect(getNestedValue(obj, 'items[2]')).toBe('c');
      });

      it('应该正确获取数组元素的属性', () => {
        const obj = { items: [{ name: 'item1' }, { name: 'item2' }] };
        expect(getNestedValue(obj, 'items[0].name')).toBe('item1');
        expect(getNestedValue(obj, 'items[1].name')).toBe('item2');
      });
    });

    describe('混合路径访问', () => {
      it('应该正确处理数组索引后嵌套对象', () => {
        const obj = {
          users: [{ profile: { name: 'John' } }, { profile: { name: 'Jane' } }],
        };
        expect(getNestedValue(obj, 'users[0].profile.name')).toBe('John');
        expect(getNestedValue(obj, 'users[1].profile.name')).toBe('Jane');
      });

      it('应该正确处理多层嵌套数组', () => {
        const obj = {
          data: {
            matrix: [
              [1, 2],
              [3, 4],
            ],
          },
        };
        expect(getNestedValue(obj, 'data.matrix[0]')).toEqual([1, 2]);
        expect(getNestedValue(obj, 'data.matrix[1]')).toEqual([3, 4]);
      });
    });

    describe('空路径处理', () => {
      it('空字符串路径应返回原对象', () => {
        const obj = { name: 'John' };
        expect(getNestedValue(obj, '')).toBe(obj);
      });

      it('空字符串路径应返回原数组', () => {
        const arr = [1, 2, 3];
        expect(getNestedValue(arr, '')).toBe(arr);
      });
    });

    describe('null/undefined 对象处理', () => {
      it('null 对象应返回 undefined', () => {
        expect(getNestedValue(null, 'name')).toBeUndefined();
      });

      it('undefined 对象应返回 undefined', () => {
        expect(getNestedValue(undefined, 'name')).toBeUndefined();
      });

      it('嵌套属性为 null 时应返回 undefined', () => {
        const obj = { user: null };
        expect(getNestedValue(obj, 'user.name')).toBeUndefined();
      });

      it('嵌套属性为 undefined 时应返回 undefined', () => {
        const obj = { user: undefined };
        expect(getNestedValue(obj, 'user.name')).toBeUndefined();
      });
    });

    describe('不存在的路径处理', () => {
      it('不存在的属性应返回 undefined', () => {
        const obj = { name: 'John' };
        expect(getNestedValue(obj, 'age')).toBeUndefined();
      });

      it('不存在的嵌套路径应返回 undefined', () => {
        const obj = { user: { name: 'John' } };
        expect(getNestedValue(obj, 'user.age')).toBeUndefined();
      });

      it('超出数组边界索引应返回 undefined', () => {
        const obj = { items: ['a', 'b'] };
        expect(getNestedValue(obj, 'items[5]')).toBeUndefined();
      });

      it('数组属性不存在时应返回 undefined', () => {
        const obj = { items: null };
        expect(getNestedValue(obj, 'items[0]')).toBeUndefined();
      });
    });

    describe('边界情况', () => {
      it('应该正确处理数字值', () => {
        const obj = { count: 42 };
        expect(getNestedValue(obj, 'count')).toBe(42);
      });

      it('应该正确处理布尔值', () => {
        const obj = { active: true };
        expect(getNestedValue(obj, 'active')).toBe(true);
      });

      it('应该正确处理空对象', () => {
        const obj = {};
        expect(getNestedValue(obj, 'name')).toBeUndefined();
      });

      it('应该正确处理空数组', () => {
        const obj = { items: [] };
        expect(getNestedValue(obj, 'items[0]')).toBeUndefined();
      });

      it('应该正确处理值为 0 的情况', () => {
        const obj = { count: 0 };
        expect(getNestedValue(obj, 'count')).toBe(0);
      });

      it('应该正确处理值为空字符串的情况', () => {
        const obj = { name: '' };
        expect(getNestedValue(obj, 'name')).toBe('');
      });

      it('应该正确处理值为 false 的情况', () => {
        const obj = { active: false };
        expect(getNestedValue(obj, 'active')).toBe(false);
      });
    });
  });
});
