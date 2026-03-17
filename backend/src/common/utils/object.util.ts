/**
 * 对象工具函数
 * 提供对象操作相关的通用工具函数
 */

/**
 * 从嵌套对象中获取指定路径的值
 * 支持点号分隔的路径（如 user.profile.name）
 * 支持数组索引访问（如 items[0].name）
 *
 * @param obj - 源对象
 * @param path - 属性路径，如 'user.profile.name' 或 'items[0].name'
 * @returns 路径对应的值，如果路径不存在或值为 null/undefined，返回 undefined
 *
 * @example
 * getNestedValue({ user: { name: 'John' } }, 'user.name') // 'John'
 * getNestedValue({ items: [{ id: 1 }] }, 'items[0].id') // 1
 * getNestedValue({ a: null }, 'a.b') // undefined
 */
export function getNestedValue(obj: any, path: string): any {
  if (!path) return obj;
  if (!obj) return undefined;

  const keys = path.split('.');
  let current = obj;

  for (const key of keys) {
    if (current === null || current === undefined) {
      return undefined;
    }

    // 支持数组索引访问，如 items[0]
    if (key.includes('[')) {
      const match = key.match(/^(\w+)\[(\d+)\]$/);
      if (match) {
        const [, arrayKey, index] = match;
        const arrayValue = current[arrayKey];
        if (arrayValue === null || arrayValue === undefined) {
          return undefined;
        }
        current = arrayValue[parseInt(index, 10)];
      } else {
        current = current[key];
      }
    } else {
      current = current[key];
    }
  }

  return current;
}
