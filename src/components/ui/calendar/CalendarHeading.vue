<script setup lang="ts">
import type { CalendarHeadingProps } from 'reka-ui'
import type { HTMLAttributes } from 'vue'
import { CalendarHeading, useForwardProps } from 'reka-ui'
import { cn } from '@/lib/utils'

const props = defineProps<
  CalendarHeadingProps & { class?: HTMLAttributes['class'] }
>()

const forwardedProps = useForwardProps(props)
</script>

<template>
  <CalendarHeading
    v-slot="{ headingValue }"
    v-bind="forwardedProps"
    :class="cn('text-sm font-medium', props.class)"
  >
    {{ headingValue }}
  </CalendarHeading>
</template>
