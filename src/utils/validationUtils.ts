export interface PropertyNameValidationResult {
  valid: boolean
  error?: string
}

const PROPERTY_NAME_REGEX = /^[a-zA-Z_][a-zA-Z0-9_]*$/

export function validatePropertyName(name: string): PropertyNameValidationResult {
  if (!name || name.trim() === '') {
    return { valid: true }
  }

  if (/^[0-9]/.test(name)) {
    return {
      valid: false,
      error: '只能以字母或下划线开头'
    }
  }

  if (!PROPERTY_NAME_REGEX.test(name)) {
    return {
      valid: false,
      error: '只能包含字母、数字或下划线'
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
