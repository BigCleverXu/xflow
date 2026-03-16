<script
  setup
  lang="ts"
  generic="
    T extends {
      id: string
      name: string
      type: DataType
      required?: boolean
      children?: T[]
    }
  "
>
import type { DataType } from '@/types/model/node'
import VariableItemBase from './VariableItemBase.vue'

interface Props {
  item: T
  depth?: number
  duplicateIds?: Set<string>
  emptyIds?: Set<string>
  showRequired?: boolean
  namePlaceholder?: string
  createChild?: () => T
}

withDefaults(defineProps<Props>(), {
  depth: 0,
  duplicateIds: () => new Set<string>(),
  emptyIds: () => new Set<string>(),
  showRequired: false,
  namePlaceholder: '名称',
  createChild: undefined,
})

const emit = defineEmits<{
  (e: 'update', item: T): void
  (e: 'delete'): void
  (e: 'addChild'): void
}>()
</script>

<template>
  <VariableItemBase
    :item="item"
    :depth="depth"
    :duplicate-ids="duplicateIds"
    :empty-ids="emptyIds"
    :show-required="showRequired"
    :name-placeholder="namePlaceholder"
    :create-child="createChild"
    @update="(updated: T) => emit('update', updated)"
    @delete="emit('delete')"
    @add-child="emit('addChild')"
  />
</template>
