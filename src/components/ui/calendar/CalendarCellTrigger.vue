<script setup lang="ts">
import type { CalendarCellTriggerProps } from 'reka-ui'
import type { HTMLAttributes } from 'vue'
import { CalendarCellTrigger, useForwardProps } from 'reka-ui'
import { cn } from '@/lib/utils'

const props = defineProps<
  CalendarCellTriggerProps & { class?: HTMLAttributes['class'] }
>()

const forwardedProps = useForwardProps(props)
</script>

<template>
  <CalendarCellTrigger
    v-bind="forwardedProps"
    :class="
      cn(
        'size-8 w-8 p-0 font-normal aria-selected:opacity-100',
        'inline-flex items-center justify-center rounded-md text-sm ring-offset-background transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
        'data-[selected]:bg-primary data-[selected]:text-primary-foreground data-[selected]:hover:bg-primary data-[selected]:hover:text-primary-foreground data-[selected]:focus:bg-primary data-[selected]:focus:text-primary-foreground',
        'data-[today]:bg-accent data-[today]:text-accent-foreground',
        'data-[outside-view]:text-muted-foreground data-[outside-view]:opacity-50 data-[outside-view]:aria-selected:bg-accent/50 data-[outside-view]:aria-selected:text-muted-foreground data-[outside-view]:aria-selected:opacity-30',
        'data-[disabled]:text-muted-foreground data-[disabled]:opacity-50',
        '[&[data-today][data-selected]]:bg-primary [&[data-today][data-selected]]:text-primary-foreground',
        props.class,
      )
    "
  >
    <slot />
  </CalendarCellTrigger>
</template>
