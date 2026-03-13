import { describe, it, expect } from 'vitest'
import { headerKeySchema, paramKeySchema } from '@/schemas/httpParamsSchema'

describe('httpParamsSchema', () => {
  describe('headerKeySchema', () => {
    it('应该拒绝空字符串', () => {
      const result = headerKeySchema.safeParse('')
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.errors[0].message).toBe(
          'key名称为必填属性，请补充完整',
        )
      }
    })

    it('应该拒绝纯空白字符', () => {
      const result = headerKeySchema.safeParse('   ')
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.errors[0].message).toBe(
          'key名称为必填属性，请补充完整',
        )
      }
    })

    it('应该接受有效的header key', () => {
      const result = headerKeySchema.safeParse('Content-Type')
      expect(result.success).toBe(true)
    })

    it('应该接受包含连字符的header key', () => {
      const result = headerKeySchema.safeParse('X-Custom-Header')
      expect(result.success).toBe(true)
    })

    it('应该拒绝超过100个字符的key', () => {
      const longKey = 'a'.repeat(101)
      const result = headerKeySchema.safeParse(longKey)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.errors[0].message).toBe('键名不能超过100个字符')
      }
    })

    it('应该接受正好100个字符的key', () => {
      const validKey = 'a'.repeat(100)
      const result = headerKeySchema.safeParse(validKey)
      expect(result.success).toBe(true)
    })
  })

  describe('paramKeySchema', () => {
    it('应该拒绝空字符串', () => {
      const result = paramKeySchema.safeParse('')
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.errors[0].message).toBe(
          'key名称为必填属性，请补充完整',
        )
      }
    })

    it('应该拒绝纯空白字符', () => {
      const result = paramKeySchema.safeParse('   ')
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.errors[0].message).toBe(
          'key名称为必填属性，请补充完整',
        )
      }
    })

    it('应该接受有效的param key', () => {
      const result = paramKeySchema.safeParse('user_name')
      expect(result.success).toBe(true)
    })

    it('应该接受以字母开头的key', () => {
      const result = paramKeySchema.safeParse('userName')
      expect(result.success).toBe(true)
    })

    it('应该接受以下划线开头的key', () => {
      const result = paramKeySchema.safeParse('_private')
      expect(result.success).toBe(true)
    })

    it('应该接受包含数字的key', () => {
      const result = paramKeySchema.safeParse('user123')
      expect(result.success).toBe(true)
    })

    it('应该接受包含连字符的key', () => {
      const result = paramKeySchema.safeParse('user-name')
      expect(result.success).toBe(true)
    })

    it('应该拒绝以数字开头的key', () => {
      const result = paramKeySchema.safeParse('123user')
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.errors[0].message).toBe(
          '只能以字母或下划线开头，且只能包含字母、数字、下划线或连字符',
        )
      }
    })

    it('应该拒绝包含特殊字符的key', () => {
      const result = paramKeySchema.safeParse('user@name')
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.errors[0].message).toBe(
          '只能以字母或下划线开头，且只能包含字母、数字、下划线或连字符',
        )
      }
    })

    it('应该拒绝包含空格的key', () => {
      const result = paramKeySchema.safeParse('user name')
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.errors[0].message).toBe(
          '只能以字母或下划线开头，且只能包含字母、数字、下划线或连字符',
        )
      }
    })

    it('应该拒绝包含点号的key', () => {
      const result = paramKeySchema.safeParse('user.name')
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.errors[0].message).toBe(
          '只能以字母或下划线开头，且只能包含字母、数字、下划线或连字符',
        )
      }
    })

    it('应该拒绝超过50个字符的key', () => {
      const longKey = 'a'.repeat(51)
      const result = paramKeySchema.safeParse(longKey)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.errors[0].message).toBe('参数名不能超过50个字符')
      }
    })

    it('应该接受正好50个字符的key', () => {
      const validKey = 'a'.repeat(50)
      const result = paramKeySchema.safeParse(validKey)
      expect(result.success).toBe(true)
    })
  })
})
