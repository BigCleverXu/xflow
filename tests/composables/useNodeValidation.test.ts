import { describe, it, expect } from 'vitest'
import { nodeNameSchema } from '@/schemas/nodeSchema'

describe('nodeNameSchema', () => {
  describe('节点名称校验', () => {
    it('应该拒绝空字符串', () => {
      const result = nodeNameSchema.safeParse('')
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.errors[0].message).toBe(
          '节点key名称为必填属性，请补充完整',
        )
      }
    })

    it('应该拒绝纯空白字符', () => {
      const result = nodeNameSchema.safeParse('   ')
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.errors[0].message).toBe(
          '节点key名称为必填属性，请补充完整',
        )
      }
    })

    it('应该拒绝仅包含制表符和换行符的字符串', () => {
      const result = nodeNameSchema.safeParse('\t\n\r')
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.errors[0].message).toBe(
          '节点key名称为必填属性，请补充完整',
        )
      }
    })

    it('应该接受有效的节点名称', () => {
      const result = nodeNameSchema.safeParse('HTTP请求')
      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data).toBe('HTTP请求')
      }
    })

    it('应该接受包含空格的有效节点名称', () => {
      const result = nodeNameSchema.safeParse('HTTP 请求节点')
      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data).toBe('HTTP 请求节点')
      }
    })

    it('应该自动去除首尾空白字符', () => {
      const result = nodeNameSchema.safeParse('  有效名称  ')
      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data).toBe('有效名称')
      }
    })

    it('应该拒绝超过50个字符的节点名称', () => {
      const longName = 'a'.repeat(51)
      const result = nodeNameSchema.safeParse(longName)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.errors[0].message).toBe('节点名称不能超过50个字符')
      }
    })

    it('应该接受正好50个字符的节点名称', () => {
      const validName = 'a'.repeat(50)
      const result = nodeNameSchema.safeParse(validName)
      expect(result.success).toBe(true)
    })

    it('应该接受单个字符的节点名称', () => {
      const result = nodeNameSchema.safeParse('A')
      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data).toBe('A')
      }
    })

    it('应该接受中文字符的节点名称', () => {
      const result = nodeNameSchema.safeParse('数据处理节点')
      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data).toBe('数据处理节点')
      }
    })

    it('应该接受包含特殊字符的节点名称', () => {
      const result = nodeNameSchema.safeParse('节点-1.0_测试')
      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data).toBe('节点-1.0_测试')
      }
    })
  })
})
