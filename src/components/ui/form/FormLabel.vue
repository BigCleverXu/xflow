<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import { injectFormField } from './context'

const props = defineProps<{
  class?: HTMLAttributes['class']
  for?: string
  required?: boolean
}>()

const { formItemId, error } = injectFormField()
</script>

<template>
  <Label
    :for="props.for || formItemId"
    :class="
      cn(
        'text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70',
        error && 'text-destructive',
        props.class,
      )
    "
  >
    <slot />
    <span v-if="required" class="text-red-500 ml-1">*</span>
  </Label>
</template>
