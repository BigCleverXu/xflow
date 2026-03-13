import { ConditionOperator } from '@/types/model/node'

export const compareValues = (
  sourceValue: any,
  targetValue: any,
  operator: ConditionOperator,
): boolean => {
  const sourceNum = Number(sourceValue)
  const targetNum = Number(targetValue)

  switch (operator) {
    case ConditionOperator.GT:
      return sourceNum > targetNum
    case ConditionOperator.LT:
      return sourceNum < targetNum
    case ConditionOperator.EQ:
      return sourceValue === targetValue
    case ConditionOperator.NE:
      return sourceValue !== targetValue
    case ConditionOperator.GTE:
      return sourceNum >= targetNum
    case ConditionOperator.LTE:
      return sourceNum <= targetNum
    case ConditionOperator.CONTAINS:
      if (typeof sourceValue === 'string' && typeof targetValue === 'string') {
        return sourceValue.includes(targetValue)
      }
      if (Array.isArray(sourceValue)) {
        return sourceValue.includes(targetValue)
      }
      return false
    case ConditionOperator.NOT_CONTAINS:
      if (typeof sourceValue === 'string' && typeof targetValue === 'string') {
        return !sourceValue.includes(targetValue)
      }
      if (Array.isArray(sourceValue)) {
        return !sourceValue.includes(targetValue)
      }
      return true
    case ConditionOperator.IS_EMPTY:
      if (sourceValue === null || sourceValue === undefined) {
        return true
      }
      if (typeof sourceValue === 'string' && sourceValue === '') {
        return true
      }
      if (Array.isArray(sourceValue) && sourceValue.length === 0) {
        return true
      }
      return false
    case ConditionOperator.IS_NOT_EMPTY:
      if (sourceValue === null || sourceValue === undefined) {
        return false
      }
      if (typeof sourceValue === 'string' && sourceValue === '') {
        return false
      }
      if (Array.isArray(sourceValue) && sourceValue.length === 0) {
        return false
      }
      return true
    default:
      return false
  }
}

export const compareWithOperator = (
  sourceValue: any,
  targetValue: any,
  operator: ConditionOperator,
): { result: boolean; error?: string } => {
  const sourceNum = Number(sourceValue)
  const targetNum = Number(targetValue)

  switch (operator) {
    case ConditionOperator.EQ:
      return { result: sourceValue === targetValue }
    case ConditionOperator.NE:
      return { result: sourceValue !== targetValue }
    case ConditionOperator.GT:
      return {
        result: !isNaN(sourceNum) && !isNaN(targetNum) && sourceNum > targetNum,
      }
    case ConditionOperator.LT:
      return {
        result: !isNaN(sourceNum) && !isNaN(targetNum) && sourceNum < targetNum,
      }
    case ConditionOperator.GTE:
      return {
        result:
          !isNaN(sourceNum) && !isNaN(targetNum) && sourceNum >= targetNum,
      }
    case ConditionOperator.LTE:
      return {
        result:
          !isNaN(sourceNum) && !isNaN(targetNum) && sourceNum <= targetNum,
      }
    case ConditionOperator.CONTAINS:
      if (typeof sourceValue === 'string' && typeof targetValue === 'string') {
        return { result: sourceValue.includes(targetValue) }
      }
      if (Array.isArray(sourceValue)) {
        return { result: sourceValue.includes(targetValue) }
      }
      return { result: false }
    case ConditionOperator.NOT_CONTAINS:
      if (typeof sourceValue === 'string' && typeof targetValue === 'string') {
        return { result: !sourceValue.includes(targetValue) }
      }
      if (Array.isArray(sourceValue)) {
        return { result: !sourceValue.includes(targetValue) }
      }
      return { result: true }
    case ConditionOperator.IS_EMPTY:
      if (sourceValue === null || sourceValue === undefined) {
        return { result: true }
      }
      if (typeof sourceValue === 'string' && sourceValue === '') {
        return { result: true }
      }
      if (Array.isArray(sourceValue) && sourceValue.length === 0) {
        return { result: true }
      }
      return { result: false }
    case ConditionOperator.IS_NOT_EMPTY:
      if (sourceValue === null || sourceValue === undefined) {
        return { result: false }
      }
      if (typeof sourceValue === 'string' && sourceValue === '') {
        return { result: false }
      }
      if (Array.isArray(sourceValue) && sourceValue.length === 0) {
        return { result: false }
      }
      return { result: true }
    default:
      return { result: false }
  }
}
