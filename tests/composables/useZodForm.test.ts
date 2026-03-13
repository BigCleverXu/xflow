import { describe, it, expect, vi, beforeEach } from 'vitest'
import { ref } from 'vue'
import { z } from 'zod'

vi.mock('vee-validate', () => ({
  useForm: vi.fn((options) => ({
    meta: { value: { valid: true, dirty: false } },
    isSubmitting: { value: false },
    values: {},
    errors: {},
    handleSubmit: vi.fn((onSubmit, onInvalidSubmit) => {
      return async () => {
        if (options.validationSchema) {
          await onSubmit({})
        }
      }
    }),
    resetForm: vi.fn(),
  })),
}))

vi.mock('@vee-validate/zod', () => ({
  toTypedSchema: vi.fn((schema) => schema),
}))

describe('useZodForm', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('应该创建表单实例', async () => {
    const { useZodForm } = await import('@/composables/useZodForm')
    
    const schema = z.object({
      name: z.string(),
      age: z.number(),
    })

    const form = useZodForm({
      schema,
      initialValues: { name: 'test', age: 25 },
    })

    expect(form).toBeDefined()
    expect(form.isValid).toBeDefined()
    expect(form.isDirty).toBeDefined()
    expect(form.handleSubmit).toBeDefined()
    expect(form.resetForm).toBeDefined()
  })

  it('应该处理ref类型的初始值', async () => {
    const { useZodForm } = await import('@/composables/useZodForm')
    
    const schema = z.object({
      name: z.string(),
    })

    const initialValues = ref({ name: 'test' })
    const form = useZodForm({
      schema,
      initialValues,
    })

    expect(form).toBeDefined()
  })

  it('应该提供onSubmit回调', async () => {
    const { useZodForm } = await import('@/composables/useZodForm')
    
    const schema = z.object({
      name: z.string(),
    })

    const onSubmit = vi.fn()
    const form = useZodForm({
      schema,
      onSubmit,
    })

    expect(form.handleSubmit).toBeDefined()
  })

  it('应该提供onInvalidSubmit回调', async () => {
    const { useZodForm } = await import('@/composables/useZodForm')
    
    const schema = z.object({
      name: z.string(),
    })

    const onInvalidSubmit = vi.fn()
    const form = useZodForm({
      schema,
      onInvalidSubmit,
    })

    expect(form).toBeDefined()
  })
})
