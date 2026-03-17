/**
 * 比较操作符枚举
 */
export enum ConditionOperator {
  GT = '>',
  LT = '<',
  EQ = '==',
  NE = '!=',
  GTE = '>=',
  LTE = '<=',
  CONTAINS = '包含',
  NOT_CONTAINS = '不包含',
  IS_EMPTY = 'is_empty',
  IS_NOT_EMPTY = 'is_not_empty',
}

/**
 * 根据操作符比较两个值
 * @param sourceValue 源值
 * @param targetValue 目标值
 * @param operator 比较操作符
 * @returns 比较结果
 */
export function compareValues(
  sourceValue: any,
  targetValue: any,
  operator: ConditionOperator | string,
): boolean {
  const sourceNum = Number(sourceValue);
  const targetNum = Number(targetValue);

  switch (operator) {
    case ConditionOperator.GT:
    case '>':
      return !isNaN(sourceNum) && !isNaN(targetNum) && sourceNum > targetNum;
    case ConditionOperator.LT:
    case '<':
      return !isNaN(sourceNum) && !isNaN(targetNum) && sourceNum < targetNum;
    case ConditionOperator.EQ:
    case '==':
      return sourceValue === targetValue;
    case ConditionOperator.NE:
    case '!=':
      return sourceValue !== targetValue;
    case ConditionOperator.GTE:
    case '>=':
      return !isNaN(sourceNum) && !isNaN(targetNum) && sourceNum >= targetNum;
    case ConditionOperator.LTE:
    case '<=':
      return !isNaN(sourceNum) && !isNaN(targetNum) && sourceNum <= targetNum;
    case ConditionOperator.CONTAINS:
    case '包含':
      if (typeof sourceValue === 'string' && typeof targetValue === 'string') {
        return sourceValue.includes(targetValue);
      }
      if (Array.isArray(sourceValue)) {
        return sourceValue.includes(targetValue);
      }
      return false;
    case ConditionOperator.NOT_CONTAINS:
    case '不包含':
      if (typeof sourceValue === 'string' && typeof targetValue === 'string') {
        return !sourceValue.includes(targetValue);
      }
      if (Array.isArray(sourceValue)) {
        return !sourceValue.includes(targetValue);
      }
      return true;
    case ConditionOperator.IS_EMPTY:
    case 'is_empty':
      if (sourceValue === null || sourceValue === undefined) {
        return true;
      }
      if (typeof sourceValue === 'string' && sourceValue === '') {
        return true;
      }
      if (Array.isArray(sourceValue) && sourceValue.length === 0) {
        return true;
      }
      return false;
    case ConditionOperator.IS_NOT_EMPTY:
    case 'is_not_empty':
      if (sourceValue === null || sourceValue === undefined) {
        return false;
      }
      if (typeof sourceValue === 'string' && sourceValue === '') {
        return false;
      }
      if (Array.isArray(sourceValue) && sourceValue.length === 0) {
        return false;
      }
      return true;
    default:
      return false;
  }
}
