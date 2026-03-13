<script setup lang="ts">
import { computed } from 'vue'
import {
  NumberField,
  NumberFieldContent,
  NumberFieldDecrement,
  NumberFieldIncrement,
  NumberFieldInput,
} from '@/components/ui/number-field'
import { Label } from '@/components/ui/label'

interface Props {
  modelValue: number
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  disabled: false,
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: number): void
}>()

const localValue = computed({
  get: () => props.modelValue ?? 0,
  set: (value: number | undefined) => {
    const numValue = value ?? 0
    const clampedValue = Math.max(0, Math.floor(numValue))
    emit('update:modelValue', clampedValue)
  },
})

const handleInputChange = (value: number | undefined) => {
  if (value === undefined || value === null || isNaN(value)) {
    emit('update:modelValue', 0)
    return
  }
  const clampedValue = Math.max(0, Math.floor(value))
  emit('update:modelValue', clampedValue)
}
</script>

<template>
  <div class="space-y-2">
    <Label class="font-medium">重试次数</Label>
    <NumberField
      :model-value="localValue"
      :min="0"
      :step="1"
      :disabled="disabled"
      :format-options="{ maximumFractionDigits: 0 }"
      @update:model-value="handleInputChange"
    >
      <NumberFieldContent>
        <NumberFieldDecrement />
        <NumberFieldInput />
        <NumberFieldIncrement />
      </NumberFieldContent>
    </NumberField>
    <p class="text-xs text-gray-500">HTTP请求失败时的自动重试次数，最小值为0</p>
  </div>
</template>
