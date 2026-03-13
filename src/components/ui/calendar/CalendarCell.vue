<script setup lang="ts">
import type { CalendarCellProps } from 'reka-ui'
import type { HTMLAttributes } from 'vue'
import { CalendarCell, useForwardProps } from 'reka-ui'
import { cn } from '@/lib/utils'

const props = defineProps<
  CalendarCellProps & { class?: HTMLAttributes['class'] }
>()

const forwardedProps = useForwardProps(props)
</script>

<template>
  <CalendarCell
    v-bind="forwardedProps"
    :class="
      cn(
        'relative p-0 text-center text-sm focus-within:relative focus-within:z-20 [&:has([data-selected])]:rounded-md [&:has([data-selected][data-outside-view])]:bg-accent/50',
        props.class,
      )
    "
  >
    <slot />
  </CalendarCell>
</template>
