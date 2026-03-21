<script setup lang="ts">
import type { InputVariable } from '@/types/model/node'
import type { UpstreamNode } from '@/composables/useUpstreamNodes'
import { DataType } from '@/types/model/node'
import { computed, toRef } from 'vue'
import { generateId } from '@/utils/typeUtils'
import { useUpstreamNodes } from '@/composables/useUpstreamNodes'
import VariableItemBase from './VariableItemBase.vue'

interface Props {
  variable: InputVariable
  depth?: number
  duplicateVariableIds?: Set<string>
  emptyVariableIds?: Set<string>
  upstreamNodes?: UpstreamNode[]
  lf?: any
  nodeId?: string
}

const props = withDefaults(defineProps<Props>(), {
  depth: 0,
  duplicateVariableIds: () => new Set<string>(),
  emptyVariableIds: () => new Set<string>(),
  upstreamNodes: undefined,
  lf: undefined,
  nodeId: undefined,
})

const emit = defineEmits<{
  (e: 'update', variable: InputVariable): void
  (e: 'delete'): void
  (e: 'addChild'): void
}>()

const lfRef = toRef(props, 'lf')
const nodeIdRef = toRef(props, 'nodeId')

const { upstreamNodes: computedUpstreamNodes } = useUpstreamNodes(
  lfRef,
  nodeIdRef,
)

const upstreamNodesList = computed(() => {
  if (props.upstreamNodes) {
    return props.upstreamNodes
  }
  return computedUpstreamNodes.value
})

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
    :show-required="false"
    name-placeholder="变量名称"
    :create-child="createChild"
    :lf="lf"
    :node-id="nodeId"
    :upstream-nodes="upstreamNodesList"
    @update="(updated: InputVariable) => emit('update', updated)"
    @delete="emit('delete')"
    @add-child="emit('addChild')"
  />
</template>
