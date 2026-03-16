<script setup lang="ts">
import type { OutputTypeProperty } from '@/types/model/node'
import { DataType } from '@/types/model/node'
import { generateId } from '@/utils/typeUtils'
import VariableItemBase from './VariableItemBase.vue'

interface Props {
  property: OutputTypeProperty
  depth?: number
  duplicatePropertyIds?: Set<string>
  emptyPropertyIds?: Set<string>
}

withDefaults(defineProps<Props>(), {
  depth: 0,
  duplicatePropertyIds: () => new Set<string>(),
  emptyPropertyIds: () => new Set<string>(),
})

const emit = defineEmits<{
  (e: 'update', property: OutputTypeProperty): void
  (e: 'delete'): void
  (e: 'addChild'): void
}>()

const createChild = (): OutputTypeProperty => ({
  id: generateId('prop'),
  name: '',
  type: DataType.STRING,
})
</script>

<template>
  <VariableItemBase
    :item="property"
    :depth="depth"
    :duplicate-ids="duplicatePropertyIds"
    :empty-ids="emptyPropertyIds"
    name-placeholder="属性名称"
    :create-child="createChild"
    @update="(updated: OutputTypeProperty) => emit('update', updated)"
    @delete="emit('delete')"
    @add-child="emit('addChild')"
  />
</template>
