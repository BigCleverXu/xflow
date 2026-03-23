import {
  computed,
  shallowRef,
  watch,
  type Ref,
  type ComputedRef,
  type ShallowRef,
} from 'vue'
import type {
  InputVariable,
  OutputProperty,
  DataType,
} from '@/types/model/node'
import { DataType as DataTypeEnum } from '@/types/model/node'
import { generateId } from '@/utils/typeUtils'
import { findAllDuplicates, findEmptyNames } from '@/utils/validationUtils'

export interface VariableItem {
  id: string
  name: string
  type: DataType
  required?: boolean
  isFixedValue?: boolean
  fixedValue?: unknown
  sourceNodeId?: string
  sourceFieldPath?: string
  children?: VariableItem[]
}

export interface UseVariableListOptions {
  prefix?: string
  defaultType?: DataType
}

function isEqual(a: unknown, b: unknown): boolean {
  return JSON.stringify(a) === JSON.stringify(b)
}

export function useVariableList<T extends VariableItem>(
  propsRef: Ref<{ modelValue: T[] }>,
  emit: (event: 'update:modelValue', value: T[]) => void,
  options: UseVariableListOptions = {},
) {
  const { prefix = 'var', defaultType = DataTypeEnum.STRING } = options

  const localModelValue: ShallowRef<T[]> = shallowRef<T[]>([])

  watch(
    () => propsRef.value.modelValue,
    (newValue) => {
      if (!isEqual(newValue, localModelValue.value)) {
        localModelValue.value = [...newValue]
      }
    },
    { deep: true },
  )

  watch(
    localModelValue,
    (newValue) => {
      if (!isEqual(newValue, propsRef.value.modelValue)) {
        emit('update:modelValue', [...newValue])
      }
    },
    { deep: true },
  )

  const createVariable = (): T =>
    ({
      id: generateId(prefix),
      name: '',
      type: defaultType,
      required: false,
    }) as T

  const addItem = () => {
    localModelValue.value = [...localModelValue.value, createVariable()]
  }

  const updateItem = (index: number, item: T) => {
    const newList = [...localModelValue.value]
    newList[index] = item
    localModelValue.value = newList
  }

  const deleteItem = (index: number) => {
    const newList = [...localModelValue.value]
    newList.splice(index, 1)
    localModelValue.value = newList
  }

  const addChildToItem = (index: number) => {
    const newList = [...localModelValue.value]
    const item = newList[index]
    const newChild = createVariable()
    if (!item.children) {
      item.children = []
    }
    item.children.push(newChild as VariableItem)
    localModelValue.value = newList
  }

  const duplicateIds: ComputedRef<Set<string>> = computed(() => {
    return new Set<string>(
      findAllDuplicates(localModelValue.value as VariableItem[]),
    )
  })

  const emptyIds: ComputedRef<Set<string>> = computed(() => {
    return new Set<string>(
      findEmptyNames(localModelValue.value as VariableItem[]),
    )
  })

  return {
    localModelValue,
    createVariable,
    addItem,
    updateItem,
    deleteItem,
    addChildToItem,
    duplicateIds,
    emptyIds,
  }
}

export function useVariableItem<T extends VariableItem>(
  propsRef: Ref<{ item: T }>,
  emit: (event: 'update', item: T) => void,
) {
  const updateName = (name: string) => {
    emit('update', { ...propsRef.value.item, name } as T)
  }

  const updateType = (type: DataType) => {
    const newType = type
    const updatedItem: T = {
      ...propsRef.value.item,
      type: newType,
    } as T

    if (newType === DataTypeEnum.OBJECT && !propsRef.value.item.children) {
      ;(updatedItem as any).children = []
    }
    if (newType !== DataTypeEnum.OBJECT) {
      delete (updatedItem as any).children
    }
    emit('update', updatedItem)
  }

  const toggleRequired = () => {
    emit('update', {
      ...propsRef.value.item,
      required: !propsRef.value.item.required,
    } as T)
  }

  const updateChild = (index: number, child: T) => {
    const newChildren = [...(propsRef.value.item.children || [])]
    newChildren[index] = child
    emit('update', {
      ...propsRef.value.item,
      children: newChildren,
    } as T)
  }

  const deleteChild = (index: number) => {
    const newChildren = [...(propsRef.value.item.children || [])]
    newChildren.splice(index, 1)
    emit('update', {
      ...propsRef.value.item,
      children: newChildren,
    } as T)
  }

  const addChildToSelf = (createChild: () => T) => {
    const newChild = createChild()
    const newChildren = [...(propsRef.value.item.children || []), newChild]
    emit('update', {
      ...propsRef.value.item,
      children: newChildren,
    } as T)
  }

  const isObjectType = computed(
    () => propsRef.value.item.type === DataTypeEnum.OBJECT,
  )

  const hasChildren = computed(
    () =>
      propsRef.value.item.children && propsRef.value.item.children.length > 0,
  )

  const clearValueSource = () => {
    emit('update', {
      ...propsRef.value.item,
      sourceNodeId: undefined,
      sourceFieldPath: undefined,
      isFixedValue: false,
      fixedValue: undefined,
    } as T)
  }

  const toggleFixedValue = () => {
    const newIsFixedValue = !propsRef.value.item.isFixedValue
    if (newIsFixedValue) {
      emit('update', {
        ...propsRef.value.item,
        isFixedValue: true,
        fixedValue: propsRef.value.item.fixedValue || '',
        sourceNodeId: undefined,
        sourceFieldPath: undefined,
      } as T)
    } else {
      emit('update', {
        ...propsRef.value.item,
        isFixedValue: false,
        fixedValue: undefined,
        sourceNodeId: undefined,
        sourceFieldPath: undefined,
      } as T)
    }
  }

  const updateFixedValue = (fixedValue: unknown) => {
    emit('update', {
      ...propsRef.value.item,
      fixedValue,
    } as T)
  }

  return {
    updateName,
    updateType,
    toggleRequired,
    updateChild,
    deleteChild,
    addChildToSelf,
    isObjectType,
    hasChildren,
    clearValueSource,
    toggleFixedValue,
    updateFixedValue,
  }
}

export function useInputVariableList(
  propsRef: Ref<{ modelValue: InputVariable[] }>,
  emit: (event: 'update:modelValue', value: InputVariable[]) => void,
) {
  return useVariableList(propsRef, emit, {
    prefix: 'var',
    defaultType: DataTypeEnum.STRING,
  })
}

export function useOutputPropertyList(
  propsRef: Ref<{ modelValue: OutputProperty[] }>,
  emit: (event: 'update:modelValue', value: OutputProperty[]) => void,
) {
  return useVariableList(propsRef, emit, {
    prefix: 'prop',
    defaultType: DataTypeEnum.STRING,
  })
}
