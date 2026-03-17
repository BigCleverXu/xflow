/**
 * 类型转换工具函数
 * 将值转换为指定的目标类型
 * @param value 要转换的值
 * @param targetType 目标类型: 'boolean' | 'number' | 'string'
 * @returns 转换后的值
 */
export function convertToType(
  value: any,
  targetType: 'boolean' | 'number' | 'string',
): any {
  if (value === undefined || value === null) return value;

  switch (targetType) {
    case 'boolean':
      if (typeof value === 'boolean') return value;
      if (typeof value === 'string') {
        if (value === 'true') return true;
        if (value === 'false') return false;
      }
      return value;
    case 'number':
      if (typeof value === 'number') return value;
      if (typeof value === 'string') {
        // 空字符串不转换
        if (value === '') return value;
        // 带空格的字符串不转换
        if (value.trim() !== value) return value;
        const num = Number(value);
        if (!isNaN(num)) return num;
      }
      return value;
    case 'string':
      return String(value);
    default:
      return value;
  }
}
