<script setup lang="ts">
import type { CalendarGridBodyProps } from 'reka-ui'
import type { HTMLAttributes } from 'vue'
import { CalendarGridBody, useForwardProps } from 'reka-ui'
import { cn } from '@/lib/utils'

const props = defineProps<CalendarGridBodyProps & { class?: HTMLAttributes['class'] }>()

const forwardedProps = useForwardProps(props)
</script>

<template>
  <CalendarGridBody
    v-bind="forwardedProps"
    :class="cn('', props.class)"
  >
    <slot />
  </CalendarGridBody>
</template>
