<script setup lang="ts">
import { ref, computed } from 'vue'
import { ChevronRight, ChevronDown } from 'lucide-vue-next'
import {
  DataType,
  type InputVariable,
  type OutputProperty,
} from '@/types/model/node'
import Badge from '@/components/ui/badge/Badge.vue'
import Button from '@/components/ui/button/Button.vue'
import { DATA_TYPE_COLORS } from '@/config/colors'

type ParamItem = InputVariable | OutputProperty

const props = defineProps<{
  item: ParamItem
  depth?: number
}>()

const depth = props.depth ?? 0
const isExpanded = ref(depth < 2)

const hasChildren = computed(() => {
  return props.item.children && props.item.children.length > 0
})

const isObjectType = computed(() => {
  return (
    props.item.type === DataType.OBJECT || props.item.type === DataType.ARRAY
  )
})

const toggle = () => {
  isExpanded.value = !isExpanded.value
}

const formatType = (type: string) => {
  return type
}

const getTypeColor = (type: string) => {
  return DATA_TYPE_COLORS[type.toLowerCase()] || DATA_TYPE_COLORS.any
}
</script>

<template>
  <div class="param-item">
    <div
      class="flex items-center gap-2 py-1.5"
      :style="{ paddingLeft: depth * 16 + 'px' }"
    >
      <Button
        v-if="hasChildren || isObjectType"
        variant="ghost"
        size="icon-sm"
        class="h-4 w-4 p-0"
        @click="toggle"
      >
        <ChevronDown v-if="isExpanded" class="h-3 w-3" />
        <ChevronRight v-else class="h-3 w-3" />
      </Button>
      <span v-else class="w-4" />

      <span class="font-medium">{{ item.name }}</span>

      <Badge
        variant="outline"
        class="text-xs"
        :style="{
          color: getTypeColor(item.type),
          borderColor: getTypeColor(item.type),
        }"
      >
        {{ formatType(item.type) }}
      </Badge>

      <Badge
        v-if="'required' in item && item.required"
        variant="default"
        class="text-xs"
      >
        必填
      </Badge>

      <span
        v-if="!hasChildren && item.type === DataType.OBJECT"
        class="text-xs text-muted-foreground"
      >
        (空对象)
      </span>
      <span
        v-else-if="!hasChildren && item.type === DataType.ARRAY"
        class="text-xs text-muted-foreground"
      >
        (空数组)
      </span>
    </div>

    <template v-if="hasChildren && isExpanded">
      <ParamItem
        v-for="child in item.children"
        :key="child.id"
        :item="child"
        :depth="depth + 1"
      />
    </template>
  </div>
</template>

<style scoped>
.param-item {
  font-size: 0.875rem;
}
</style>
