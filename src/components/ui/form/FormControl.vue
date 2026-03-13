<script setup lang="ts">
import { useVModel } from '@vueuse/core'
import type { HTMLAttributes } from 'vue'
import { cn } from '@/lib/utils'
import { injectFormField } from './context'

const props = defineProps<{
  defaultValue?: string | number
  modelValue?: string | number
  class?: HTMLAttributes['class']
}>()

const emits = defineEmits<{
  (e: 'update:modelValue', payload: string | number): void
}>()

const modelValue = useVModel(props, 'modelValue', emits, {
  passive: true,
  defaultValue: props.defaultValue,
})

const { formItemId, formDescriptionId, formMessageId, error } =
  injectFormField()
</script>

<template>
  <slot
    :id="formItemId"
    :model-value="modelValue"
    :aria-describedby="formDescriptionId"
    :aria-invalid="!!error"
    :aria-errormessage="formMessageId"
    :class="
      cn(
        error &&
          'ring-1 ring-red-300 border-red-300 focus-visible:ring-red-300',
        props.class,
      )
    "
    @update:model-value="modelValue = $event"
  />
</template>
