<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import type { BadgeVariants } from '.'
import { cn } from '@/lib/utils'
import { badgeVariants } from '.'

interface Props {
  variant?: BadgeVariants['variant']
  class?: HTMLAttributes['class']
  style?: HTMLAttributes['style']
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'default',
  class: '',
  style: undefined,
})
</script>

<template>
  <div
    :class="cn(badgeVariants({ variant }), props.class)"
    :style="props.style"
  >
    <slot />
  </div>
</template>
