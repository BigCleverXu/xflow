import { ref, computed, watch, type Ref } from 'vue'
import { toast } from 'vue-sonner'
import { isTypeCompatible, getDataTypeLabel } from '@/utils/typeUtils'
import { getNodeConfigSchema, type ConfigField } from '@/config/nodeConfigSchemas'
import { DataType, type InputVariable, type OutputProperty, type ConditionRule, type SwitchRuleItem } from '@/types/model/node'

export interface PreviousNode {
  id: string
  text: string
  type: string
  outputDataType: DataType
  outputProperties?: OutputProperty[]
}

export interface UseNodeValidationOptions {
  nodeName: Ref<string>
  nodeProperties: Ref<Record<string, any>>
  configSchema: Ref<ConfigField[]>
  selectedSourceNode: ComputedRef<PreviousNode | undefined>
  outputDataType: Ref<DataType>
}

import type { ComputedRef } from 'vue'

export function useNodeValidation(options: UseNodeValidationOptions) {
  const { nodeName, nodeProperties, configSchema, selectedSourceNode, outputDataType } = options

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

  const validateField = (fieldName: string, value: any, isRequired: boolean = false): string => {
    if (isRequired && (value === undefined || value === null || value === '')) {
      return '此字段为必填项'
    }
    return ''
  }

  const validateNodeName = () => {
    if (!nodeName.value || nodeName.value.trim() === '') {
      validationErrors.value.nodeName = '请填写节点名称'
    } else {
      delete validationErrors.value.nodeName
    }
  }

  const validateNodeProperties = () => {
    configSchema.value.forEach(field => {
      if (field.required) {
        const error = validateField(field.key, nodeProperties.value[field.key], true)
        if (error) {
          validationErrors.value[field.key] = error
        } else {
          delete validationErrors.value[field.key]
        }
      }
    })
  }

  const validateConfig = (): boolean => {
    configError.value = null
    validationErrors.value = {}

    if (!nodeName.value || nodeName.value.trim() === '') {
      configError.value = '请填写节点名称'
      toast.error('配置验证失败', { description: '请填写节点名称' })
      return false
    }

    for (const field of configSchema.value) {
      if (field.required === true) {
        const value = nodeProperties.value[field.key]
        if (value === undefined || value === null || value === '') {
          configError.value = `请填写必填字段: ${field.label}`
          toast.error('配置验证失败', { description: `请填写必填字段: ${field.label}` })
          return false
        }
      }
    }

    return true
  }

  watch(nodeName, validateNodeName)

  watch(nodeProperties, validateNodeProperties, { deep: true })

  watch([selectedSourceNode, outputDataType], updateTypeWarning)

  return {
    configError,
    typeWarning,
    validationErrors,
    hasTypeMismatch,
    validateConfig,
    validateField,
    validateNodeName,
    validateNodeProperties,
    updateTypeWarning
  }
}
