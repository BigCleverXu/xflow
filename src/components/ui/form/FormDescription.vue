<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { cn } from '@/lib/utils'
import { injectFormField } from './context'

const props = defineProps<{
  class?: HTMLAttributes['class']
}>()

const { formDescriptionId } = injectFormField()
</script>

<template>
  <p
    :id="formDescriptionId"
    :class="cn('text-xs text-muted-foreground', props.class)"
  >
    <slot />
  </p>
</template>
