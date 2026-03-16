<script setup lang="ts">
import type { OutputProperty } from '@/types/model/node'
import { DataType } from '@/types/model/node'
import { generateId } from '@/utils/typeUtils'
import VariableItemBase from './VariableItemBase.vue'

interface Props {
  property: OutputProperty
  depth?: number
  duplicatePropertyIds?: Set<string>
}

withDefaults(defineProps<Props>(), {
  depth: 0,
  duplicatePropertyIds: () => new Set<string>(),
})

const emit = defineEmits<{
  (e: 'update', property: OutputProperty): void
  (e: 'delete'): void
  (e: 'addChild'): void
}>()

const createChild = (): OutputProperty => ({
  id: generateId('prop'),
  name: '',
  type: DataType.STRING,
  required: false,
})
</script>

<template>
  <VariableItemBase
    :item="property"
    :depth="depth"
    :duplicate-ids="duplicatePropertyIds"
    :empty-ids="new Set<string>()"
    :show-required="true"
    name-placeholder="属性名称"
    :create-child="createChild"
    @update="(updated: OutputProperty) => emit('update', updated)"
    @delete="emit('delete')"
    @add-child="emit('addChild')"
  />
</template>
