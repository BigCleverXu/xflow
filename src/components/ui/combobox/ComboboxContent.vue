<script setup lang="ts">
import type { ComboboxContentProps } from 'reka-ui'
import type { HTMLAttributes } from 'vue'
import { ComboboxContent, ComboboxPortal, ComboboxViewport } from 'reka-ui'
import { cn } from '@/lib/utils'

interface Props extends ComboboxContentProps {
  class?: HTMLAttributes['class']
}

const props = withDefaults(defineProps<Props>(), {
  position: 'popper',
  align: 'start',
  sideOffset: 4
})
</script>

<template>
  <ComboboxPortal>
    <ComboboxContent
      v-bind="props"
      :class="cn(
        'z-50 w-full rounded-md border bg-popover text-popover-foreground shadow-md outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2',
        props.class
      )"
    >
      <ComboboxViewport class="p-1 max-h-60 overflow-y-auto">
        <slot />
      </ComboboxViewport>
    </ComboboxContent>
  </ComboboxPortal>
</template>
