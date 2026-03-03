<script setup lang="ts">
import type { ComboboxItemProps } from 'reka-ui'
import type { HTMLAttributes } from 'vue'
import { ComboboxItem, ComboboxItemIndicator } from 'reka-ui'
import { cn } from '@/lib/utils'
import { Check } from 'lucide-vue-next'

interface Props extends ComboboxItemProps {
  class?: HTMLAttributes['class']
}

const props = defineProps<Props>()
</script>

<template>
  <ComboboxItem
    v-bind="props"
    :class="cn(
      'relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
      props.class
    )"
  >
    <span class="absolute right-2 flex h-3.5 w-3.5 items-center justify-center">
      <ComboboxItemIndicator>
        <Check class="h-4 w-4" />
      </ComboboxItemIndicator>
    </span>
    <slot />
  </ComboboxItem>
</template>
