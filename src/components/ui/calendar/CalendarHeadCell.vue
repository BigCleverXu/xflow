<script setup lang="ts">
import type { CalendarHeadCellProps } from 'reka-ui'
import type { HTMLAttributes } from 'vue'
import { CalendarHeadCell, useForwardProps } from 'reka-ui'
import { cn } from '@/lib/utils'

const props = defineProps<
  CalendarHeadCellProps & { class?: HTMLAttributes['class'] }
>()

const forwardedProps = useForwardProps(props)
</script>

<template>
  <CalendarHeadCell
    v-bind="forwardedProps"
    :class="
      cn(
        'text-muted-foreground rounded-md w-8 font-normal text-[0.8rem]',
        props.class,
      )
    "
  >
    <slot />
  </CalendarHeadCell>
</template>
