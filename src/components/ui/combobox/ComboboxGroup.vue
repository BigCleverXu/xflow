<script setup lang="ts">
import type { ComboboxGroupProps } from 'reka-ui'
import type { HTMLAttributes } from 'vue'
import { ComboboxGroup, ComboboxLabel } from 'reka-ui'
import { cn } from '@/lib/utils'

interface Props extends ComboboxGroupProps {
  class?: HTMLAttributes['class']
  heading?: string
}

const props = defineProps<Props>()
</script>

<template>
  <ComboboxGroup
    v-bind="props"
    :class="cn(
      'overflow-hidden p-1 text-foreground [&_[role=group]]:p-0',
      props.class
    )"
  >
    <ComboboxLabel v-if="heading" class="px-2 py-1.5 text-xs font-medium text-muted-foreground">
      {{ heading }}
    </ComboboxLabel>
    <slot />
  </ComboboxGroup>
</template>
