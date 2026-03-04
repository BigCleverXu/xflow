<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { cn } from '@/lib/utils'
import { injectFormField } from './context'

const props = defineProps<{
  class?: HTMLAttributes['class']
}>()

const { formItemId, error } = injectFormField()
</script>

<template>
  <div
    :id="formItemId"
    :class="cn('space-y-2', props.class)"
    :data-error="error ? '' : undefined"
  >
    <slot />
  </div>
</template>
