import { z } from 'zod'
import { valueSourceSchema } from './httpParamsSchema'
import { DataType } from '@/types/model/node'

export const propertyNameSchema = z
  .string()
  .min(1, '名称不能为空')
  .max(20, '名称不能超过20个字符')
  .regex(/^[a-zA-Z_][a-zA-Z0-9_]*$/, '只能以字母或下划线开头')

export const nodeNameSchema = z
  .string()
  .trim()
  .min(1, '节点key名称为必填属性，请补充完整')
  .max(50, '节点名称不能超过50个字符')

export const urlSchema = z
  .string()
  .min(1, '请填写URL')
  .refine(
    (val) => {
      // 移除所有节点引用后验证URL格式
      const cleanedUrl = val.replace(/\{\{[^}]+\}\}/g, '')
      // 如果只剩下空字符串或只有节点引用，则通过
      if (!cleanedUrl || cleanedUrl.trim() === '') return true
      // 否则验证剩余部分是否为有效URL
      try {
        new URL(cleanedUrl)
        return true
      } catch {
        // 尝试添加协议后验证
        try {
          new URL('https://' + cleanedUrl)
          return true
        } catch {
          return false
        }
      }
    },
    { message: '请输入有效的URL地址' },
  )

export const requiredStringSchema = z.string().min(1, '此字段为必填项')

export const optionalStringSchema = z.string().optional()

export const positiveNumberSchema = z
  .number()
  .positive('请输入大于0的数字')
  .optional()

export const delayTimeSchema = z
  .number()
  .int('延迟时间必须为整数')
  .min(0, '延迟时间不能为负数')
  .max(86400000, '延迟时间不能超过24小时')

export function createNodeConfigSchema(
  fields: { key: string; required: boolean }[],
) {
  const shape: Record<string, z.ZodTypeAny> = {}
  for (const field of fields) {
    if (field.required) {
      shape[field.key] = requiredStringSchema
    } else {
      shape[field.key] = optionalStringSchema
    }
  }
  return z.object(shape)
}

export const urlFieldSchema = z.string().min(1, 'URL不能为空')

export function createNumberFieldSchema(options?: {
  min?: number
  max?: number
  required?: boolean
}) {
  let schema = z.number()

  if (options?.min !== undefined) {
    schema = schema.min(options.min, `数值不能小于${options.min}`)
  }
  if (options?.max !== undefined) {
    schema = schema.max(options.max, `数值不能大于${options.max}`)
  }

  if (options?.required === false) {
    return schema.optional()
  }
  return schema
}

export const selectFieldSchema = z.string().min(1, '请选择一个选项')

export const codeFieldSchema = z.string().min(1, '代码不能为空')

export const jsonCodeFieldSchema = z
  .string()
  .min(1, '代码不能为空')
  .refine((val) => {
    try {
      JSON.parse(val)
      return true
    } catch {
      return false
    }
  }, '请输入有效的JSON格式')

export interface ConfigField {
  key: string
  label: string
  type:
    | 'text'
    | 'number'
    | 'select'
    | 'boolean'
    | 'textarea'
    | 'url-with-selector'
    | 'body-params-editor'
    | 'header-params-editor'
    | 'auth-params-editor'
    | 'retry-count'
    | 'value-source-selector'
    | 'output-type-editor'
  required?: boolean
  options?: Array<{ label: string; value: string } | string>
  min?: number
  max?: number
  allowedDataTypes?: DataType[]
}

export function createDynamicConfigSchema(
  fields: ConfigField[],
  options?: {
    urlFields?: string[]
    jsonFields?: string[]
    numberRanges?: Record<string, { min?: number; max?: number }>
  },
): z.ZodObject<any> {
  const shape: Record<string, z.ZodTypeAny> = {}

  for (const field of fields) {
    const fieldKey = field.key
    const isUrlField = options?.urlFields?.includes(fieldKey)
    const isJsonField = options?.jsonFields?.includes(fieldKey)
    const numberRange = options?.numberRanges?.[fieldKey]

    let schema: z.ZodTypeAny

    switch (field.type) {
      case 'number':
      case 'retry-count':
        schema = createNumberFieldSchema({
          min: numberRange?.min ?? field.min,
          max: numberRange?.max ?? field.max,
          required: field.required,
        })
        break

      case 'url-with-selector':
        schema = isUrlField ? urlFieldSchema : urlSchema
        if (field.required === false) {
          schema = schema.optional()
        }
        break

      case 'select':
        schema = selectFieldSchema
        if (field.required === false) {
          schema = z.string().optional()
        }
        break

      case 'value-source-selector':
        schema = valueSourceSchema.optional()
        break

      case 'output-type-editor':
        schema = z.any().optional()
        break

      case 'textarea':
        schema = isJsonField ? jsonCodeFieldSchema : codeFieldSchema
        if (field.required === false) {
          schema = z.string().optional()
        }
        break

      case 'boolean':
        schema = z.boolean()
        break

      case 'text':
      default:
        schema =
          field.required !== false ? requiredStringSchema : optionalStringSchema
        break
    }

    shape[fieldKey] = schema
  }

  return z.object(shape)
}

export const nodeConfigFormSchema = z.object({
  nodeName: nodeNameSchema,
  outputDataType: z.string().optional(),
  properties: z.record(z.any()).optional(),
})

export const baseNodeConfigSchema = z.object({
  nodeName: nodeNameSchema,
  outputDataType: z.string().optional(),
})
