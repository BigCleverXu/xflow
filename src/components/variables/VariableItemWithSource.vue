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
  upstreamNodes?: any[]
  lf?: any
  nodeId?: string
}

defineProps<Props>()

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

const variableItemBaseRef = ref<any>(null)

const handleSelect = (selection: {
  nodeId: string
  fieldPath?: string
  dataType?: DataType
}) => {
  variableItemBaseRef.value?.handleSelect(selection)
}

defineExpose({
  handleSelect,
})
</script>

<template>
  <VariableItemBase
    ref="variableItemBaseRef"
    :item="variable"
    :depth="depth"
    :duplicate-ids="duplicateVariableIds"
    :empty-ids="emptyVariableIds"
    :show-required="false"
    name-placeholder="变量名称"
    :create-child="createChild"
    :lf="lf"
    :node-id="nodeId"
    :upstream-nodes="upstreamNodes"
    @update="(updated: InputVariable) => emit('update', updated)"
    @delete="emit('delete')"
    @add-child="emit('addChild')"
  />
</template>
