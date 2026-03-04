import { describe, it, expect } from 'vitest'
import {
  isEmptyKeyValue,
  validateKeyValue,
  isInvalidPropertyName,
  getPropertyNameError
} from '@/utils/validationUtils'

describe('validationUtils', () => {
  describe('isEmptyKeyValue', () => {
    describe('正常场景', () => {
      it('应返回 false 当键名有效', () => {
        expect(isEmptyKeyValue('validKey')).toBe(false)
        expect(isEmptyKeyValue('key123')).toBe(false)
        expect(isEmptyKeyValue('_private')).toBe(false)
      })

      it('应返回 false 当键名包含数字和下划线', () => {
        expect(isEmptyKeyValue('my_key_123')).toBe(false)
      })
    })

    describe('边界情况', () => {
      it('应返回 true 当键名为空字符串', () => {
        expect(isEmptyKeyValue('')).toBe(true)
      })

      it('应返回 true 当键名只有空格', () => {
        expect(isEmptyKeyValue('   ')).toBe(true)
        expect(isEmptyKeyValue('\t')).toBe(true)
        expect(isEmptyKeyValue('\n')).toBe(true)
      })

      it('应返回 true 当键名为 null', () => {
        expect(isEmptyKeyValue(null as any)).toBe(true)
      })

      it('应返回 true 当键名为 undefined', () => {
        expect(isEmptyKeyValue(undefined as any)).toBe(true)
      })
    })
  })

  describe('validateKeyValue', () => {
    describe('正常场景', () => {
      it('应返回有效当键名合法', () => {
        const result = validateKeyValue('validKey')
        expect(result.valid).toBe(true)
        expect(result.error).toBeUndefined()
      })

      it('应返回有效当键名以字母开头', () => {
        const result = validateKeyValue('myKey')
        expect(result.valid).toBe(true)
      })

      it('应返回有效当键名以下划线开头', () => {
        const result = validateKeyValue('_private')
        expect(result.valid).toBe(true)
      })

      it('应返回有效当键名包含数字', () => {
        const result = validateKeyValue('key123')
        expect(result.valid).toBe(true)
      })
    })

    describe('边界情况', () => {
      it('应返回无效当键名为空', () => {
        const result = validateKeyValue('')
        expect(result.valid).toBe(false)
        expect(result.error).toBe('变量key名称为必填属性，请补充完整')
      })

      it('应返回无效当键名只有空格', () => {
        const result = validateKeyValue('   ')
        expect(result.valid).toBe(false)
        expect(result.error).toBe('变量key名称为必填属性，请补充完整')
      })

      it('应返回无效当键名为 null', () => {
        const result = validateKeyValue(null as any)
        expect(result.valid).toBe(false)
        expect(result.error).toBe('变量key名称为必填属性，请补充完整')
      })

      it('应返回无效当键名为 undefined', () => {
        const result = validateKeyValue(undefined as any)
        expect(result.valid).toBe(false)
        expect(result.error).toBe('变量key名称为必填属性，请补充完整')
      })

      it('应返回无效当键名以数字开头', () => {
        const result = validateKeyValue('123key')
        expect(result.valid).toBe(false)
        expect(result.error).toBe('只能以字母或下划线开头')
      })

      it('应返回无效当键名包含特殊字符', () => {
        const result = validateKeyValue('my-key')
        expect(result.valid).toBe(false)
        expect(result.error).toBe('只能包含字母、数字或下划线')
      })

      it('应返回无效当键名包含空格', () => {
        const result = validateKeyValue('my key')
        expect(result.valid).toBe(false)
        expect(result.error).toBe('只能包含字母、数字或下划线')
      })

      it('应返回无效当键名包含点号', () => {
        const result = validateKeyValue('my.key')
        expect(result.valid).toBe(false)
        expect(result.error).toBe('只能包含字母、数字或下划线')
      })

      it('应返回无效当键名包含中文', () => {
        const result = validateKeyValue('我的键')
        expect(result.valid).toBe(false)
        expect(result.error).toBe('只能包含字母、数字或下划线')
      })
    })

    describe('错误处理', () => {
      it('应正确处理各种特殊输入', () => {
        expect(validateKeyValue('a').valid).toBe(true)
        expect(validateKeyValue('A').valid).toBe(true)
        expect(validateKeyValue('Z').valid).toBe(true)
        expect(validateKeyValue('z').valid).toBe(true)
      })
    })
  })

  describe('isInvalidPropertyName', () => {
    describe('正常场景', () => {
      it('应返回 false 当属性名合法', () => {
        expect(isInvalidPropertyName('validName')).toBe(false)
        expect(isInvalidPropertyName('_private')).toBe(false)
        expect(isInvalidPropertyName('property123')).toBe(false)
      })
    })

    describe('边界情况', () => {
      it('应返回 true 当属性名为空', () => {
        expect(isInvalidPropertyName('')).toBe(true)
      })

      it('应返回 true 当属性名只有空格', () => {
        expect(isInvalidPropertyName('  ')).toBe(true)
      })

      it('应返回 true 当属性名以数字开头', () => {
        expect(isInvalidPropertyName('123abc')).toBe(true)
      })

      it('应返回 true 当属性名包含非法字符', () => {
        expect(isInvalidPropertyName('my-prop')).toBe(true)
        expect(isInvalidPropertyName('my prop')).toBe(true)
        expect(isInvalidPropertyName('my.prop')).toBe(true)
      })

      it('应返回 true 当属性名为 null', () => {
        expect(isInvalidPropertyName(null as any)).toBe(true)
      })

      it('应返回 true 当属性名为 undefined', () => {
        expect(isInvalidPropertyName(undefined as any)).toBe(true)
      })
    })
  })

  describe('getPropertyNameError', () => {
    describe('正常场景', () => {
      it('应返回 undefined 当属性名合法', () => {
        expect(getPropertyNameError('validName')).toBeUndefined()
        expect(getPropertyNameError('_private')).toBeUndefined()
        expect(getPropertyNameError('prop_123')).toBeUndefined()
      })
    })

    describe('边界情况', () => {
      it('应返回错误信息当属性名为空', () => {
        expect(getPropertyNameError('')).toBe('变量key名称为必填属性，请补充完整')
      })

      it('应返回错误信息当属性名只有空格', () => {
        expect(getPropertyNameError('   ')).toBe('变量key名称为必填属性，请补充完整')
      })

      it('应返回错误信息当属性名以数字开头', () => {
        expect(getPropertyNameError('123abc')).toBe('只能以字母或下划线开头')
      })

      it('应返回错误信息当属性名包含非法字符', () => {
        expect(getPropertyNameError('my-key')).toBe('只能包含字母、数字或下划线')
        expect(getPropertyNameError('my prop')).toBe('只能包含字母、数字或下划线')
        expect(getPropertyNameError('my.key')).toBe('只能包含字母、数字或下划线')
      })

      it('应返回错误信息当属性名为 null', () => {
        expect(getPropertyNameError(null as any)).toBe('变量key名称为必填属性，请补充完整')
      })

      it('应返回错误信息当属性名为 undefined', () => {
        expect(getPropertyNameError(undefined as any)).toBe('变量key名称为必填属性，请补充完整')
      })
    })

    describe('错误处理', () => {
      it('应返回正确的错误类型', () => {
        expect(getPropertyNameError('123')).toBeDefined()
        expect(getPropertyNameError('my-key')).toBeDefined()
        expect(typeof getPropertyNameError('123')).toBe('string')
        expect(typeof getPropertyNameError('my-key')).toBe('string')
      })

      it('应区分不同类型的错误', () => {
        const emptyError = getPropertyNameError('')
        const numberError = getPropertyNameError('123')
        const specialCharError = getPropertyNameError('my-key')
        
        expect(emptyError).toBe('变量key名称为必填属性，请补充完整')
        expect(numberError).toBe('只能以字母或下划线开头')
        expect(specialCharError).toBe('只能包含字母、数字或下划线')
        
        expect(emptyError).not.toBe(numberError)
        expect(numberError).not.toBe(specialCharError)
      })
    })
  })
})
