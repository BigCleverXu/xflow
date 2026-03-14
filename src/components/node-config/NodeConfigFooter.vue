<script setup lang="ts">
import { Button } from '@/components/ui/button'

interface Props {
  isLoading?: boolean
  disabled?: boolean
  hasValidationErrors?: boolean
}

withDefaults(defineProps<Props>(), {
  isLoading: false,
  disabled: false,
  hasValidationErrors: false,
})

const emit = defineEmits<{
  save: []
  cancel: []
}>()

const handleSave = () => {
  emit('save')
}

const handleCancel = () => {
  emit('cancel')
}
</script>

<template>
  <div
    class="flex gap-2 p-4 border-t border-gray-200 bg-white flex-shrink-0 shadow-sm"
  >
    <Button
      variant="default"
      size="sm"
      :disabled="hasValidationErrors || disabled"
      :loading="isLoading"
      class="text-sm flex-1 transition-all duration-200 hover:shadow-md"
      @click="handleSave"
    >
      {{ isLoading ? '保存中...' : '保存' }}
    </Button>
    <Button
      variant="outline"
      size="sm"
      :disabled="isLoading"
      class="text-sm flex-1 transition-all duration-200 hover:shadow-md"
      @click="handleCancel"
    >
      取消
    </Button>
  </div>
</template>
