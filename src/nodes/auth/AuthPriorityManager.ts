import type { AuthResult, AuthSource } from '@/types/node/auth'

export const PriorityStrategy = {
  HEADER: 1,
  QUERY: 2,
} as const

export type PriorityValue =
  (typeof PriorityStrategy)[keyof typeof PriorityStrategy]

class AuthPriorityManager {
  static readonly HEADER_PRIORITY = PriorityStrategy.HEADER
  static readonly QUERY_PRIORITY = PriorityStrategy.QUERY

  static getPriorityBySource(source: AuthSource): PriorityValue {
    return source === 'header' ? this.HEADER_PRIORITY : this.QUERY_PRIORITY
  }

  static mergeAuthResults(
    headerResult: AuthResult,
    queryResult: AuthResult,
  ): AuthResult {
    if (!headerResult.isValid && !queryResult.isValid) {
      return {
        isValid: false,
        error: headerResult.error || queryResult.error,
      }
    }

    const validResult = headerResult.isValid ? headerResult : queryResult
    const invalidResult = headerResult.isValid ? queryResult : headerResult

    const mergedHeaders = {
      ...(invalidResult.headers || {}),
      ...(validResult.headers || {}),
    }

    const mergedQuery = {
      ...(invalidResult.query || {}),
      ...(validResult.query || {}),
    }

    return {
      isValid: true,
      headers:
        Object.keys(mergedHeaders).length > 0 ? mergedHeaders : undefined,
      query: Object.keys(mergedQuery).length > 0 ? mergedQuery : undefined,
    }
  }

  static selectHigherPriority(
    result1: AuthResult,
    result2: AuthResult,
  ): AuthResult {
    if (!result1.isValid && !result2.isValid) {
      return result1
    }

    if (!result1.isValid) {
      return result2
    }

    if (!result2.isValid) {
      return result1
    }

    const headers1 = result1.headers
    const headers2 = result2.headers
    const query1 = result1.query
    const query2 = result2.query

    const hasHeaders1 = headers1 && Object.keys(headers1).length > 0
    const hasHeaders2 = headers2 && Object.keys(headers2).length > 0
    const hasQuery1 = query1 && Object.keys(query1).length > 0
    const hasQuery2 = query2 && Object.keys(query2).length > 0

    if (hasHeaders1 && !hasHeaders2) {
      return result1
    }

    if (!hasHeaders1 && hasHeaders2) {
      return result2
    }

    if (hasHeaders1 && hasHeaders2) {
      return result1
    }

    if (hasQuery1 && hasQuery2) {
      return result1
    }

    if (hasQuery1) {
      return result1
    }

    if (hasQuery2) {
      return result2
    }

    return result1
  }

  static selectBySourcePriority(
    headerResult: AuthResult,
    queryResult: AuthResult,
  ): AuthResult {
    const headerPriority = this.HEADER_PRIORITY
    const queryPriority = this.QUERY_PRIORITY

    if (headerPriority < queryPriority) {
      if (headerResult.isValid) {
        return headerResult
      }
      if (queryResult.isValid) {
        return queryResult
      }
    } else {
      if (queryResult.isValid) {
        return queryResult
      }
      if (headerResult.isValid) {
        return headerResult
      }
    }

    return {
      isValid: false,
      error: headerResult.error || queryResult.error,
    }
  }
}

export { AuthPriorityManager }
