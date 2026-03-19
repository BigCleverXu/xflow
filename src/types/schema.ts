export type JsonSchemaType =
  | 'string'
  | 'number'
  | 'integer'
  | 'boolean'
  | 'object'
  | 'array'
  | 'null'
  | undefined

export interface JsonSchemaProperty {
  type?: JsonSchemaType
  description?: string
  default?: unknown
  example?: unknown
  enum?: unknown[]
  items?: JsonSchema
  properties?: Record<string, JsonSchema>
  required?: string[]
  additionalProperties?: boolean | JsonSchema
  minimum?: number
  maximum?: number
  minLength?: number
  maxLength?: number
  pattern?: string
}

export type JsonSchema = {
  $schema?: string
  $id?: string
  title?: string
  description?: string
  type?: JsonSchemaType | JsonSchemaType[]
  format?: string
  nullable?: boolean
} & JsonSchemaProperty

export interface ValidationError {
  line: number
  column: number
  message: string
  severity: 'error' | 'warning' | 'information'
}
