<script setup lang="ts">
import type { InputVariable } from '@/types/model/node'
import { DataType } from '@/types/model/node'
import { generateId } from '@/utils/typeUtils'
import VariableItemBase from './VariableItemBase.vue'

interface Props {
  variable: InputVariable
  depth?: number
  duplicateVariableIds?: Set<string>
  emptyVariableIds?: Set<string>
}

withDefaults(defineProps<Props>(), {
  depth: 0,
  duplicateVariableIds: () => new Set<string>(),
  emptyVariableIds: () => new Set<string>(),
})

const emit = defineEmits<{
  (e: 'update', variable: InputVariable): void
  (e: 'delete'): void
  (e: 'addChild'): void
}>()

const createChild = (): InputVariable => ({
  id: generateId('var'),
  name: '',
  type: DataType.STRING,
  required: false,
})
</script>

<template>
  <VariableItemBase
    :item="variable"
    :depth="depth"
    :duplicate-ids="duplicateVariableIds"
    :empty-ids="emptyVariableIds"
    :show-required="true"
    name-placeholder="变量名称"
    :create-child="createChild"
    @update="(updated: InputVariable) => emit('update', updated)"
    @delete="emit('delete')"
    @add-child="emit('addChild')"
  />
</template>
