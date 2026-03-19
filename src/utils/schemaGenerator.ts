import type { InputVariable } from '@/types/model/node'
import { DataType } from '@/types/model/node'
import type { JsonSchema, JsonSchemaProperty } from '@/types/schema'

export function dataTypeToJsonSchemaType(
  type: DataType,
): JsonSchemaProperty['type'] {
  switch (type) {
    case DataType.STRING:
      return 'string'
    case DataType.NUMBER:
      return 'number'
    case DataType.BOOLEAN:
      return 'boolean'
    case DataType.OBJECT:
      return 'object'
    case DataType.ARRAY:
      return 'array'
    case DataType.NULL:
      return 'null'
    case DataType.UNDEFINED:
      return undefined
    case DataType.ANY:
    default:
      return undefined
  }
}

export function getDefaultValueForType(
  type: DataType,
  children?: InputVariable[],
): unknown {
  switch (type) {
    case DataType.STRING:
      return ''
    case DataType.NUMBER:
      return 0
    case DataType.BOOLEAN:
      return false
    case DataType.OBJECT:
      if (children && children.length > 0) {
        const obj: Record<string, unknown> = {}
        children.forEach((child) => {
          obj[child.name] = getDefaultValueForType(child.type, child.children)
        })
        return obj
      }
      return {}
    case DataType.ARRAY:
      if (children && children.length > 0) {
        return [getDefaultValueForType(children[0].type, children[0].children)]
      }
      return []
    case DataType.NULL:
      return null
    case DataType.UNDEFINED:
      return undefined
    case DataType.ANY:
    default:
      return undefined
  }
}

function generateSchemaFromChildren(children: InputVariable[]): {
  properties: Record<string, JsonSchema>
  required: string[]
} {
  const properties: Record<string, JsonSchema> = {}
  const required: string[] = []

  children.forEach((child) => {
    properties[child.name] = generateSchemaFromVariable(child)
    if (child.required) {
      required.push(child.name)
    }
  })

  return { properties, required }
}

export function generateSchemaFromVariable(
  variable: InputVariable,
): JsonSchema {
  let schema: JsonSchema = {
    title: variable.name,
  }

  if (variable.type === DataType.OBJECT || variable.type === DataType.ARRAY) {
    if (variable.children && variable.children.length > 0) {
      if (variable.type === DataType.OBJECT) {
        const { properties, required } = generateSchemaFromChildren(
          variable.children,
        )
        schema = {
          ...schema,
          type: 'object',
          properties,
          additionalProperties: false,
        }
        if (required.length > 0) {
          schema.required = required
        }
      } else {
        const itemSchema = generateSchemaFromVariable(variable.children[0])
        schema = {
          ...schema,
          type: 'array',
          items: itemSchema,
        }
      }
    } else {
      schema = {
        ...schema,
        type: variable.type === DataType.OBJECT ? 'object' : 'array',
      }
      if (variable.type === DataType.OBJECT) {
        schema.additionalProperties = true
      }
    }
  } else {
    schema = {
      ...schema,
      type: dataTypeToJsonSchemaType(variable.type),
    }
  }

  return schema
}

export function generateSchemaSnippet(schema: JsonSchema): string {
  if (schema.type === 'object' && schema.properties) {
    const entries = Object.entries(schema.properties).map(([key, value]) => {
      const defaultValue = getDefaultValueForDisplay(value)
      return `"${key}": ${defaultValue}`
    })
    return `{ ${entries.join(', ')} }`
  }

  if (schema.type === 'array' && schema.items) {
    const itemSnippet = generateSchemaSnippet(schema.items)
    return `[${itemSnippet}]`
  }

  return getDefaultValueForDisplay(schema)
}

function getDefaultValueForDisplay(schema: JsonSchema): string {
  if (schema.type === 'string') {
    return '""'
  }
  if (schema.type === 'number') {
    return '0'
  }
  if (schema.type === 'boolean') {
    return 'false'
  }
  if (schema.type === 'null') {
    return 'null'
  }
  if (schema.type === 'object' && schema.properties) {
    const entries = Object.entries(schema.properties).map(([key, value]) => {
      return `"${key}": ${getDefaultValueForDisplay(value)}`
    })
    return `{ ${entries.join(', ')} }`
  }
  if (schema.type === 'array' && schema.items) {
    return `[${getDefaultValueForDisplay(schema.items)}]`
  }
  return 'null'
}
