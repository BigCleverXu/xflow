<script setup lang="ts">
import type { CalendarNextProps } from 'reka-ui'
import type { HTMLAttributes } from 'vue'
import { CalendarNext, useForwardProps } from 'reka-ui'
import { ChevronRight } from 'lucide-vue-next'
import { cn } from '@/lib/utils'

const props = defineProps<
  CalendarNextProps & { class?: HTMLAttributes['class'] }
>()

const forwardedProps = useForwardProps(props)
</script>

<template>
  <CalendarNext
    v-bind="forwardedProps"
    :class="
      cn(
        'inline-flex items-center cursor-pointer justify-center rounded-md text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none',
        props.class,
      )
    "
  >
    <ChevronRight class="h-4 w-4" />
  </CalendarNext>
</template>
