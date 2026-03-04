import { z } from 'zod'

export const propertyNameSchema = z
  .string()
  .min(1, '名称不能为空')
  .max(20, '名称不能超过20个字符')
  .regex(/^[a-zA-Z_][a-zA-Z0-9_]*$/, '只能以字母或下划线开头，且只能包含字母、数字或下划线')

export const nodeNameSchema = z
  .string()
  .trim()
  .min(1, '节点key名称为必填属性，请补充完整')
  .max(50, '节点名称不能超过50个字符')

export const urlSchema = z
  .string()
  .min(1, '请填写URL')
  .url('请输入有效的URL地址')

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

export function createNodeConfigSchema(fields: { key: string; required: boolean }[]) {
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

export const baseNodeConfigSchema = z.object({
  nodeName: nodeNameSchema,
  outputDataType: z.string().optional()
})
