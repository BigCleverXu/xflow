<script setup lang="ts">
import { Plus } from 'lucide-vue-next'
import Button from '@/components/ui/button/Button.vue'

export interface ParamsEditorBaseProps {
  title: string
  addButtonText?: string
  emptyText?: string
  keyPlaceholder?: string
  valuePlaceholder?: string
  keyLabel?: string
  valueLabel?: string
}

withDefaults(defineProps<ParamsEditorBaseProps>(), {
  addButtonText: '添加参数',
  emptyText: '暂无参数配置，点击上方按钮添加',
  keyPlaceholder: '输入参数名称',
  valuePlaceholder: '输入固定值或选择变量...',
  keyLabel: '键名',
  valueLabel: '值',
})

const emit = defineEmits<{
  (e: 'add'): void
  (e: 'delete', id: string): void
  (e: 'update-key', id: string, key: string): void
  (e: 'update-value-source', id: string, valueSource: any): void
}>()

const handleAdd = () => {
  emit('add')
}
</script>

<template>
  <div class="params-editor-base space-y-3">
    <div
      class="flex flex-col sm:flex-row sm:items-center justify-between gap-2"
    >
      <h4 class="text-sm font-medium">{{ title }}</h4>
      <Button
        variant="outline"
        size="sm"
        class="h-7 text-xs"
        @click="handleAdd"
      >
        <Plus class="w-3 h-3 mr-1" />
        {{ addButtonText }}
      </Button>
    </div>

    <slot name="extra" />

    <div
      v-if="$slots.empty"
      class="text-sm text-gray-500 py-4 text-center border border-dashed rounded-lg"
    >
      <slot name="empty" />
    </div>
  </div>
</template>
