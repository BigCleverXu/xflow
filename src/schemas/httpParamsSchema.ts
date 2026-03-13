import { z } from 'zod'

export const headerKeySchema = z
  .string()
  .trim()
  .min(1, 'key名称为必填属性，请补充完整')
  .max(100, '键名不能超过100个字符')

export const paramKeySchema = z
  .string()
  .trim()
  .min(1, 'key名称为必填属性，请补充完整')
  .max(50, '参数名不能超过50个字符')
  .regex(
    /^[a-zA-Z_][a-zA-Z0-9_-]*$/,
    '只能以字母或下划线开头，且只能包含字母、数字、下划线或连字符',
  )

export const valueSourceSchema = z.object({
  valueType: z.enum(['node', 'fixed']),
  sourceNodeId: z.string().optional(),
  sourceFieldPath: z.string().optional(),
  fixedValue: z.string().optional(),
})

export const httpHeaderSchema = z.object({
  id: z.string(),
  key: headerKeySchema,
  valueType: z.enum(['node', 'fixed']),
  sourceNodeId: z.string().optional(),
  sourceFieldPath: z.string().optional(),
  fixedValue: z.string().optional(),
  isPreset: z.boolean(),
})

export const bodyParamSchema = z.object({
  id: z.string(),
  key: paramKeySchema,
  valueType: z.enum(['node', 'fixed']),
  sourceNodeId: z.string().optional(),
  sourceFieldPath: z.string().optional(),
  fixedValue: z.string().optional(),
})

export const authParamSchema = z.object({
  id: z.string(),
  key: paramKeySchema,
  location: z.enum(['header', 'query']),
  valueType: z.enum(['node', 'fixed']),
  sourceNodeId: z.string().optional(),
  sourceFieldPath: z.string().optional(),
  fixedValue: z.string().optional(),
})

export const queryParamSchema = z.object({
  id: z.string(),
  key: paramKeySchema,
  valueType: z.enum(['node', 'fixed']),
  sourceNodeId: z.string().optional(),
  sourceFieldPath: z.string().optional(),
  fixedValue: z.string().optional(),
})

export const headersSchema = z.array(httpHeaderSchema)

export const bodyParamsSchema = z.array(bodyParamSchema)

export const authParamsSchema = z.array(authParamSchema)

export const queryParamsSchema = z.array(queryParamSchema)

export function createUniqueKeysSchema<T extends { id: string; key: string }>(
  message: string = '存在重复的键名',
) {
  return z.custom<T[]>(
    (items) => {
      if (!Array.isArray(items)) return true

      const keyMap = new Map<string, number>()
      for (const item of items) {
        if (item.key) {
          const count = keyMap.get(item.key) || 0
          keyMap.set(item.key, count + 1)
        }
      }

      for (const [, count] of keyMap) {
        if (count > 1) return false
      }

      return true
    },
    {
      message,
    },
  )
}

export const uniqueHeadersSchema = createUniqueKeysSchema<{
  id: string
  key: string
}>('存在重复的请求头键名')
export const uniqueBodyParamsSchema = createUniqueKeysSchema<{
  id: string
  key: string
}>('存在重复的参数名')
export const uniqueAuthParamsSchema = createUniqueKeysSchema<{
  id: string
  key: string
}>('存在重复的参数名')
export const uniqueQueryParamsSchema = createUniqueKeysSchema<{
  id: string
  key: string
}>('存在重复的参数名')
