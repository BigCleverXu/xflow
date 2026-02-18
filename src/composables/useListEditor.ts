import { ref, watch, type Ref } from 'vue'
import { generateId } from '@/utils/typeUtils'

export interface ListEditorOptions<T> {
  generateItem: () => T
  onAdd?: (item: T) => void
  onDelete?: (index: number, item: T) => void
  onUpdate?: (index: number, item: T) => void
}

export function useListEditor<T extends { id: string }>(
  modelValue: Ref<T[]>,
  options: ListEditorOptions<T>
) {
  const localItems = ref<T[]>([...modelValue.value]) as Ref<T[]>

  watch(
    () => modelValue.value,
    (newValue) => {
      if (JSON.stringify(newValue) !== JSON.stringify(localItems.value)) {
        localItems.value = [...newValue]
      }
    },
    { deep: true }
  )

  watch(
    localItems,
    (newValue) => {
      if (JSON.stringify(newValue) !== JSON.stringify(modelValue.value)) {
        modelValue.value = [...newValue]
      }
    },
    { deep: true }
  )

  function addItem(): T {
    const newItem = options.generateItem()
    localItems.value = [...localItems.value, newItem]
    options.onAdd?.(newItem)
    return newItem
  }

  function updateItem(index: number, item: T): void {
    const newList = [...localItems.value]
    newList[index] = item
    localItems.value = newList
    options.onUpdate?.(index, item)
  }

  function deleteItem(index: number): void {
    const item = localItems.value[index]
    const newList = [...localItems.value]
    newList.splice(index, 1)
    localItems.value = newList
    options.onDelete?.(index, item)
  }

  function moveItem(fromIndex: number, toIndex: number): void {
    const newList = [...localItems.value]
    const [removed] = newList.splice(fromIndex, 1)
    newList.splice(toIndex, 0, removed)
    localItems.value = newList
  }

  function clearAll(): void {
    localItems.value = []
  }

  return {
    localItems,
    addItem,
    updateItem,
    deleteItem,
    moveItem,
    clearAll,
  }
}

export function useNestedListEditor<T extends { id: string; children?: T[] }>(
  modelValue: Ref<T[]>,
  createItem: () => T
) {
  const baseEditor = useListEditor(modelValue, {
    generateItem: createItem,
  })

  function addChildToItem(index: number): T | null {
    const item = baseEditor.localItems.value[index]
    if (!item) return null

    const newChild = createItem()
    const updatedItem = {
      ...item,
      children: [...(item.children || []), newChild],
    }
    baseEditor.updateItem(index, updatedItem)
    return newChild
  }

  function updateChildItem(parentIndex: number, childIndex: number, child: T): void {
    const parent = baseEditor.localItems.value[parentIndex]
    if (!parent || !parent.children) return

    const newChildren = [...parent.children]
    newChildren[childIndex] = child
    baseEditor.updateItem(parentIndex, { ...parent, children: newChildren })
  }

  function deleteChildItem(parentIndex: number, childIndex: number): void {
    const parent = baseEditor.localItems.value[parentIndex]
    if (!parent || !parent.children) return

    const newChildren = [...parent.children]
    newChildren.splice(childIndex, 1)
    baseEditor.updateItem(parentIndex, { ...parent, children: newChildren })
  }

  return {
    ...baseEditor,
    addChildToItem,
    updateChildItem,
    deleteChildItem,
  }
}
