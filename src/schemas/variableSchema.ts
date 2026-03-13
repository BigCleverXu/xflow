import { z } from 'zod'
import { DataType } from '@/types/model/node'

export const variableNameSchema = z
  .string()
  .min(1, '变量名不能为空')
  .max(20, '变量名不能超过20个字符')
  .regex(/^[a-zA-Z_][a-zA-Z0-9_]*$/, '只能以字母或下划线开头')

export const dataTypeSchema = z.nativeEnum(DataType)

export const inputVariableSchema: z.ZodType<{
  id: string
  name: string
  type: DataType
  required?: boolean
  isFixedValue?: boolean
  fixedValue?: any
  sourceNodeId?: string
  sourceFieldPath?: string
  value?: any
  children?: any[]
}> = z.object({
  id: z.string(),
  name: variableNameSchema,
  type: dataTypeSchema,
  required: z.boolean().optional().default(false),
  isFixedValue: z.boolean().optional(),
  fixedValue: z.any().optional(),
  sourceNodeId: z.string().optional(),
  sourceFieldPath: z.string().optional(),
  value: z.any().optional(),
  children: z.lazy(() => inputVariableSchema.array()).optional(),
})

export const outputPropertySchema: z.ZodType<{
  id: string
  name: string
  type: DataType
  required?: boolean
  description?: string
  children?: any[]
}> = z.object({
  id: z.string(),
  name: variableNameSchema,
  type: dataTypeSchema,
  required: z.boolean().optional().default(false),
  description: z.string().optional(),
  children: z.lazy(() => outputPropertySchema.array()).optional(),
})

export const inputVariablesSchema = z.array(inputVariableSchema)

export const outputPropertiesSchema = z.array(outputPropertySchema)

export function createUniqueVariableNamesSchema() {
  return z.custom<InputVariable[]>(
    (variables) => {
      if (!Array.isArray(variables)) return true

      const collectNames = (
        vars: InputVariable[],
        names: string[],
      ): string[] => {
        for (const v of vars) {
          if (v.name) {
            names.push(v.name)
          }
          if (v.children) {
            collectNames(v.children, names)
          }
        }
        return names
      }

      const names = collectNames(variables, [])
      const uniqueNames = new Set(names)
      return names.length === uniqueNames.size
    },
    {
      message: '存在重复的变量名',
    },
  )
}

export function createUniquePropertyNamesSchema() {
  return z.custom<OutputProperty[]>(
    (properties) => {
      if (!Array.isArray(properties)) return true

      const collectNames = (
        props: OutputProperty[],
        names: string[],
      ): string[] => {
        for (const p of props) {
          if (p.name) {
            names.push(p.name)
          }
          if (p.children) {
            collectNames(p.children, names)
          }
        }
        return names
      }

      const names = collectNames(properties, [])
      const uniqueNames = new Set(names)
      return names.length === uniqueNames.size
    },
    {
      message: '存在重复的属性名',
    },
  )
}

interface InputVariable {
  id: string
  name: string
  type: DataType
  required?: boolean
  children?: InputVariable[]
}

interface OutputProperty {
  id: string
  name: string
  type: DataType
  required?: boolean
  children?: OutputProperty[]
}
