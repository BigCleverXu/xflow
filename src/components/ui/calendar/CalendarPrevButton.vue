<script setup lang="ts">
import type { CalendarPrevProps } from 'reka-ui'
import type { HTMLAttributes } from 'vue'
import { CalendarPrev, useForwardProps } from 'reka-ui'
import { ChevronLeft } from 'lucide-vue-next'
import { cn } from '@/lib/utils'

const props = defineProps<
  CalendarPrevProps & { class?: HTMLAttributes['class'] }
>()

const forwardedProps = useForwardProps(props)
</script>

<template>
  <CalendarPrev
    v-bind="forwardedProps"
    :class="
      cn(
        'inline-flex items-center cursor-pointer justify-center rounded-md text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none',
        props.class,
      )
    "
  >
    <ChevronLeft class="h-4 w-4" />
  </CalendarPrev>
</template>
