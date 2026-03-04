const PROPERTY_NAME_REGEX = /^[a-zA-Z_][a-zA-Z0-9_]*$/

function validatePropertyName(name: string): { valid: boolean; error?: string } {
  if (!name || name.trim() === '') {
    return { 
      valid: false, 
      error: '变量key名称为必填属性，请补充完整' 
    }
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

export function isEmptyKeyValue(key: string): boolean {
  return !key || key.trim() === ''
}

export function validateKeyValue(key: string): { valid: boolean; error?: string } {
  if (isEmptyKeyValue(key)) {
    return { 
      valid: false, 
      error: '变量key名称为必填属性，请补充完整' 
    }
  }
  return validatePropertyName(key)
}
