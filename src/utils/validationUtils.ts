import { paramKeySchema, headerKeySchema } from '@/schemas/httpParamsSchema'

const PROPERTY_NAME_REGEX = /^[a-zA-Z_][a-zA-Z0-9_]*$/

function validatePropertyName(name: string): {
  valid: boolean
  error?: string
} {
  if (!name || name.trim() === '') {
    return {
      valid: false,
      error: '变量key名称为必填属性，请补充完整',
    }
  }

  if (/^[0-9]/.test(name)) {
    return {
      valid: false,
      error: '只能以字母或下划线开头',
    }
  }

  if (!PROPERTY_NAME_REGEX.test(name)) {
    return {
      valid: false,
      error: '只能包含字母、数字或下划线',
    }
  }

  return { valid: true }
}

export function isInvalidPropertyName(name: string): boolean {
  return !validatePropertyName(name).valid
}

export function getPropertyNameError(name: string): string | undefined {
  const result = validatePropertyName(name)
  return result.error
}

export function isDuplicateKey<T extends { id: string; key: string }>(
  items: T[],
  id: string,
  key: string,
): boolean {
  if (!key) return false
  return items.filter((p) => p.key === key && p.id !== id).length > 0
}

export function getKeyError(key: string): string | undefined {
  if (!key || key.trim() === '') {
    return '参数key不能为空'
  }
  const result = paramKeySchema.safeParse(key)
  if (!result.success) {
    return result.error.errors[0]?.message
  }
  return undefined
}

export function getHeaderKeyError(key: string): string | undefined {
  if (!key || key.trim() === '') {
    return '请求头名称不能为空'
  }
  const result = headerKeySchema.safeParse(key)
  if (!result.success) {
    return result.error.errors[0]?.message
  }
  return undefined
}

export function getHeaderError<T extends { id: string; key: string }>(
  items: T[],
  header: T,
): string | undefined {
  if (isDuplicateKey(items, header.id, header.key)) {
    return '请求头名称重复'
  }
  return getHeaderKeyError(header.key)
}

export function getParamError<T extends { id: string; key: string }>(
  items: T[],
  param: T,
): string | undefined {
  if (isDuplicateKey(items, param.id, param.key)) {
    return '参数名重复'
  }
  return getKeyError(param.key)
}

export function findDuplicatesInLevel<T extends { id: string; name?: string }>(
  items: T[],
): string[] {
  const nameCount = new Map<string, string[]>()

  items.forEach((item) => {
    if (item.name && item.name.trim()) {
      const existing = nameCount.get(item.name) || []
      existing.push(item.id)
      nameCount.set(item.name, existing)
    }
  })

  const duplicateIds: string[] = []
  nameCount.forEach((ids) => {
    if (ids.length > 1) {
      duplicateIds.push(...ids)
    }
  })

  return duplicateIds
}

export function findAllDuplicates<
  T extends { id: string; name?: string; children?: T[] },
>(items: T[]): string[] {
  const allDuplicates = findDuplicatesInLevel(items)

  items.forEach((item) => {
    if (item.children && item.children.length > 0) {
      allDuplicates.push(...findAllDuplicates(item.children))
    }
  })

  return allDuplicates
}

export function findEmptyNames<
  T extends { id: string; name?: string; children?: T[] },
>(items: T[]): string[] {
  const emptyIds: string[] = []

  items.forEach((item) => {
    if (!item.name || item.name.trim() === '') {
      emptyIds.push(item.id)
    }
    if (item.children && item.children.length > 0) {
      emptyIds.push(...findEmptyNames(item.children))
    }
  })

  return emptyIds
}

export function hasDuplicateKeys(items: { key: string }[]): boolean {
  const keySet = new Set<string>()
  for (const item of items) {
    if (!item.key || item.key.trim() === '') continue
    if (keySet.has(item.key)) {
      return true
    }
    keySet.add(item.key)
  }
  return false
}

export function hasEmptyKeys(items: { key: string }[]): boolean {
  for (const item of items) {
    if (!item.key || item.key.trim() === '') {
      return true
    }
  }
  return false
}
