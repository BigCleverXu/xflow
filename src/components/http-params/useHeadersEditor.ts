import { computed, ref, watch, type Ref, type ComputedRef } from 'vue'
import { generateId } from '@/utils/typeUtils'
import type { ValueSource } from '@/types/model/node'
import { HTTP_PRESET_HEADERS, isPresetHeaderKey } from '@/config/httpConfig'
import type { PresetHeader } from '@/config/httpConfig'
import { getHeaderError } from '@/utils/validationUtils'
import { useParamsEditor } from './useParamsEditor'

export interface HttpHeader {
  id: string
  key: string
  valueType: 'node' | 'fixed'
  sourceNodeId?: string
  sourceFieldPath?: string
  fixedValue?: string
  isPreset: boolean
}

export interface UseHeadersEditorOptions {
  modelValue: Ref<string | HttpHeader[]>
  lf?: any
  nodeId?: string
}

export interface UseHeadersEditorReturn {
  headers: Ref<HttpHeader[]>
  presetHeaders: ComputedRef<HttpHeader[]>
  customHeaders: ComputedRef<HttpHeader[]>
  availablePresets: ComputedRef<PresetHeader[]>
  showValueDropdown: Ref<string | null>
  showPresetSelector: Ref<boolean>
  addHeader: () => void
  addPresetHeader: (preset: PresetHeader) => void
  deleteHeader: (id: string) => void
  updateHeaderKey: (id: string, key: string) => void
  updateFixedValue: (id: string, value: string) => void
  selectPresetValue: (id: string, value: string) => void
  handleHeaderValueSourceUpdate: (id: string, valueSource: ValueSource) => void
  getHeaderErrorMsg: (header: HttpHeader) => string | undefined
  getValueSource: (header: HttpHeader) => ValueSource
}

export const parseHeaders = (jsonString: string): HttpHeader[] => {
  if (!jsonString || jsonString.trim() === '' || jsonString === '{}') {
    return []
  }

  try {
    const parsed = JSON.parse(jsonString)
    if (typeof parsed !== 'object' || parsed === null) {
      return []
    }

    return Object.entries(parsed).map(([key, value]) => {
      const strValue = String(value)
      const nodeRefMatch = strValue.match(/^\{\{([^}]+)\}\}$/)

      if (nodeRefMatch) {
        const ref = nodeRefMatch[1].trim()
        const [nodeId, ...fieldParts] = ref.split('.')
        const fieldPath =
          fieldParts.length > 0 ? fieldParts.join('.') : undefined

        return {
          id: generateId('header'),
          key,
          valueType: 'node' as const,
          sourceNodeId: nodeId,
          sourceFieldPath: fieldPath,
          isPreset: isPresetHeaderKey(key),
        }
      }

      return {
        id: generateId('header'),
        key,
        valueType: 'fixed' as const,
        fixedValue: strValue,
        isPreset: isPresetHeaderKey(key),
      }
    })
  } catch {
    return []
  }
}

const headersToJson = (headerList: HttpHeader[]): string => {
  const obj: Record<string, string> = {}
  headerList.forEach((h) => {
    if (h.key && h.key.trim()) {
      if (h.valueType === 'fixed') {
        obj[h.key] = h.fixedValue || ''
      } else if (h.sourceNodeId) {
        obj[h.key] = `{{${h.sourceNodeId}.${h.sourceFieldPath || 'output'}}}`
      }
    }
  })
  return JSON.stringify(obj)
}

export function useHeadersEditor(
  options: UseHeadersEditorOptions,
): UseHeadersEditorReturn {
  const { modelValue } = options

  const headers = ref<HttpHeader[]>([])
  const showValueDropdown = ref<string | null>(null)
  const showPresetSelector = ref(false)

  const modelValueRef = computed(() => headers.value)

  const {
    addParam,
    deleteParam,
    updateKey,
    getValueSource: getValueSourceFromParams,
    updateValueSource,
    getParamError: getHeaderErrorMsg,
  } = useParamsEditor<HttpHeader>({
    modelValue: modelValueRef,
    getKeyError: (param, allParams) => getHeaderError(allParams, param),
    createNewParam: () => ({
      id: generateId('header'),
      key: '',
      valueType: 'fixed',
      fixedValue: '',
      isPreset: false,
    }),
    updateParamFromValueSource: (param, valueSource) => ({
      ...param,
      valueType: valueSource.valueType,
      sourceNodeId: valueSource.sourceNodeId,
      sourceFieldPath: valueSource.sourceFieldPath,
      fixedValue: valueSource.fixedValue,
    }),
  })

  const presetHeaders = computed(() =>
    headers.value.filter((h) => h.isPreset && isPresetHeaderKey(h.key)),
  )

  const customHeaders = computed(() =>
    headers.value.filter((h) => !h.isPreset || !isPresetHeaderKey(h.key)),
  )

  const availablePresets = computed(() => {
    const usedKeys = new Set(presetHeaders.value.map((h) => h.key))
    return HTTP_PRESET_HEADERS.filter((p) => !usedKeys.has(p.key))
  })

  watch(
    () => modelValue.value,
    (newValue) => {
      const inputArray = Array.isArray(newValue)
        ? newValue
        : parseHeaders(newValue || '{}')
      const currentJson = headersToJson(headers.value)
      const newJson = headersToJson(inputArray)
      if (currentJson !== newJson) {
        headers.value = inputArray
      }
    },
    { immediate: true },
  )

  watch(
    headers,
    (newHeaders) => {
      if (Array.isArray(modelValue.value)) {
        modelValue.value = newHeaders
      }
    },
    { deep: true },
  )

  const addHeader = () => {
    addParam((value) => {
      headers.value = value
    })
  }

  const addPresetHeader = (preset: PresetHeader) => {
    const newHeader: HttpHeader = {
      id: generateId('header'),
      key: preset.key,
      valueType: 'fixed',
      fixedValue: preset.presetValues?.[0] || '',
      isPreset: true,
    }
    headers.value = [...headers.value, newHeader]
    showPresetSelector.value = false
  }

  const deleteHeader = (id: string) => {
    deleteParam(id, (value) => {
      headers.value = value
    })
  }

  const updateHeaderKey = (id: string, key: string) => {
    updateKey(id, key, (value) => {
      headers.value = value.map((h) =>
        h.id === id ? { ...h, key, isPreset: isPresetHeaderKey(key) } : h,
      )
    })
  }

  const updateFixedValue = (id: string, value: string) => {
    const header = headers.value.find((h) => h.id === id)
    if (header) {
      header.fixedValue = value
    }
  }

  const selectPresetValue = (id: string, value: string) => {
    const header = headers.value.find((h) => h.id === id)
    if (header) {
      header.fixedValue = value
    }
    showValueDropdown.value = null
  }

  const handleHeaderValueSourceUpdate = (
    id: string,
    valueSource: ValueSource,
  ) => {
    updateValueSource(id, valueSource, (value) => {
      headers.value = value
    })
  }

  const getValueSource = (header: HttpHeader): ValueSource => {
    return getValueSourceFromParams(header)
  }

  return {
    headers,
    presetHeaders,
    customHeaders,
    availablePresets,
    showValueDropdown,
    showPresetSelector,
    addHeader,
    addPresetHeader,
    deleteHeader,
    updateHeaderKey,
    updateFixedValue,
    selectPresetValue,
    handleHeaderValueSourceUpdate,
    getHeaderErrorMsg,
    getValueSource,
  }
}
