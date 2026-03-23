import { computed, type Ref, type ComputedRef } from 'vue'
import type { ValueSource } from '@/types/model/node'
import { generateId } from '@/utils/typeUtils'

export interface ParamItem {
  id: string
  key: string
  valueType: 'node' | 'fixed'
  sourceNodeId?: string
  sourceFieldPath?: string
  fixedValue?: string
}

export interface UseParamsEditorOptions<T extends ParamItem> {
  modelValue: Ref<T[]>
  getKeyError: (param: T, params: T[]) => string | undefined
  createNewParam: () => T
  updateParamFromValueSource: (param: T, valueSource: ValueSource) => T
}

export interface UseParamsEditorReturn<T extends ParamItem> {
  params: ComputedRef<T[]>
  addParam: (emit: (value: T[]) => void) => void
  deleteParam: (id: string, emit: (value: T[]) => void) => void
  updateKey: (id: string, key: string, emit: (value: T[]) => void) => void
  getValueSource: (param: T) => ValueSource
  updateValueSource: (
    id: string,
    valueSource: ValueSource,
    emit: (value: T[]) => void,
  ) => void
  getParamError: (param: T) => string | undefined
  generateNewId: (prefix: string) => string
}

export function useParamsEditor<T extends ParamItem>(
  options: UseParamsEditorOptions<T>,
): UseParamsEditorReturn<T> {
  const {
    modelValue,
    getKeyError,
    createNewParam,
    updateParamFromValueSource,
  } = options

  const params = computed(() => modelValue.value || [])

  const addParam = (emit: (value: T[]) => void) => {
    const newParam = createNewParam()
    emit([...params.value, newParam])
  }

  const deleteParam = (id: string, emit: (value: T[]) => void) => {
    emit(params.value.filter((p) => p.id !== id))
  }

  const updateKey = (id: string, key: string, emit: (value: T[]) => void) => {
    emit(params.value.map((p) => (p.id === id ? { ...p, key } : p)))
  }

  const getValueSource = (param: T): ValueSource => ({
    valueType: param.valueType,
    sourceNodeId: param.sourceNodeId,
    sourceFieldPath: param.sourceFieldPath,
    fixedValue: param.fixedValue,
  })

  const updateValueSource = (
    id: string,
    valueSource: ValueSource,
    emit: (value: T[]) => void,
  ) => {
    emit(
      params.value.map((p) =>
        p.id === id ? updateParamFromValueSource(p, valueSource) : p,
      ),
    )
  }

  const getParamError = (param: T): string | undefined => {
    return getKeyError(param, params.value)
  }

  const generateNewId = (prefix: string) => generateId(prefix)

  return {
    params,
    addParam,
    deleteParam,
    updateKey,
    getValueSource,
    updateValueSource,
    getParamError,
    generateNewId,
  }
}
