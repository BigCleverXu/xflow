<script setup lang="ts">
import type { CalendarGridRowProps } from 'reka-ui'
import type { HTMLAttributes } from 'vue'
import { CalendarGridRow, useForwardProps } from 'reka-ui'
import { cn } from '@/lib/utils'

const props = defineProps<
  CalendarGridRowProps & { class?: HTMLAttributes['class'] }
>()

const forwardedProps = useForwardProps(props)
</script>

<template>
  <CalendarGridRow
    v-bind="forwardedProps"
    :class="cn('flex mt-2 w-full', props.class)"
  >
    <slot />
  </CalendarGridRow>
</template>
