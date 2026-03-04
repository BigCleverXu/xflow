<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { cn } from '@/lib/utils'
import { injectFormField } from './context'

const props = defineProps<{
  class?: HTMLAttributes['class']
}>()

const { formMessageId, error } = injectFormField()
</script>

<template>
  <p
    v-if="error"
    :id="formMessageId"
    :class="cn('text-xs font-medium text-red-500', props.class)"
    role="alert"
  >
    {{ error }}
  </p>
</template>
