import { ref, computed, watch, type Ref, type ComputedRef } from 'vue'
import { toast } from 'vue-sonner'
import { z } from 'zod'
import { isTypeCompatible, getDataTypeLabel } from '@/utils/typeUtils'
import { type ConfigField } from '@/config/nodeConfigSchemas'
import { DataType, type OutputProperty } from '@/types/model/node'
import { nodeNameSchema, createDynamicConfigSchema } from '@/schemas/nodeSchema'

export interface PreviousNode {
  id: string
  text: string
  type: string
  outputDataType: DataType
  outputProperties?: OutputProperty[]
}

interface UseNodeValidationOptions {
  nodeName: Ref<string>
  nodeProperties: Ref<Record<string, any>>
  configSchema: Ref<ConfigField[]>
  selectedSourceNode: ComputedRef<PreviousNode | undefined>
  outputDataType: Ref<DataType>
}

export function useNodeValidation(options: UseNodeValidationOptions) {
  const {
    nodeName,
    nodeProperties,
    configSchema,
    selectedSourceNode,
    outputDataType,
  } = options

  const configError = ref<string | null>(null)
  const typeWarning = ref<string | null>(null)
  const validationErrors = ref<Record<string, string>>({})

  const hasTypeMismatch = computed(() => {
    if (!selectedSourceNode.value) return false
    const sourceType = selectedSourceNode.value.outputDataType
    const targetType = outputDataType.value
    return !isTypeCompatible(sourceType, targetType)
  })

  const updateTypeWarning = () => {
    if (hasTypeMismatch.value) {
      const source = selectedSourceNode.value
      if (source) {
        typeWarning.value = `数据类型不匹配: 前置节点输出类型为 "${getDataTypeLabel(source.outputDataType)}"，当前节点期望类型为 "${getDataTypeLabel(outputDataType.value)}"`
      }
    } else {
      typeWarning.value = null
    }
  }

  const createNodeSchema = () => {
    const configShape = createDynamicConfigSchema(configSchema.value)
    return z.object({
      nodeName: nodeNameSchema,
      ...configShape.shape,
    })
  }

  const createValidationSchema = () => {
    return createDynamicConfigSchema(configSchema.value)
  }

  const validateNodeName = () => {
    const result = nodeNameSchema.safeParse(nodeName.value)
    if (!result.success) {
      validationErrors.value.nodeName =
        result.error.errors[0]?.message || '节点key名称为必填属性，请补充完整'
    } else {
      delete validationErrors.value.nodeName
    }
  }

  const validateNodeProperties = () => {
    const schema = createValidationSchema()
    const result = schema.safeParse(nodeProperties.value)
    if (!result.success) {
      for (const error of result.error.errors) {
        const fieldPath = error.path.join('.')
        validationErrors.value[fieldPath] = error.message
      }
    }
  }

  const validateConfig = (): boolean => {
    configError.value = null
    validationErrors.value = {}

    const schema = createNodeSchema()
    const values: Record<string, any> = {
      nodeName: nodeName.value,
    }

    for (const field of configSchema.value) {
      values[field.key] = nodeProperties.value[field.key]
    }

    const result = schema.safeParse(values)

    if (!result.success) {
      const firstError = result.error.errors[0]
      configError.value = firstError?.message || '配置验证失败'
      toast.error('配置验证失败', { description: configError.value })

      for (const error of result.error.errors) {
        const fieldPath = error.path.join('.')
        validationErrors.value[fieldPath] = error.message
      }

      return false
    }

    return true
  }

  const validateSingleField = (
    fieldName: string,
    value: any,
  ): string | null => {
    if (fieldName === 'nodeName') {
      const result = nodeNameSchema.safeParse(value)
      if (!result.success) {
        return (
          result.error.errors[0]?.message || '节点key名称为必填属性，请补充完整'
        )
      }
      return null
    }

    const schema = createValidationSchema()
    const fieldSchema = schema.shape[fieldName]
    if (fieldSchema) {
      const result = fieldSchema.safeParse(value)
      if (!result.success) {
        return result.error.errors[0]?.message || '此字段校验失败'
      }
    }

    return null
  }

  const clearFieldError = (fieldName: string) => {
    delete validationErrors.value[fieldName]
  }

  watch([selectedSourceNode, outputDataType], updateTypeWarning)

  return {
    configError,
    typeWarning,
    validationErrors,
    hasTypeMismatch,
    validateConfig,
    validateNodeName,
    validateNodeProperties,
    validateSingleField,
    updateTypeWarning,
    clearFieldError,
  }
}
