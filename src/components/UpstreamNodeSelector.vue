<script setup lang="ts">
import type {
  UpstreamNode,
  CascaderOption,
} from '@/composables/useUpstreamNodes'
import type { DataType } from '@/types/model/node'
import { buildCascaderOptions } from '@/composables/useUpstreamNodes'
import { ChevronRight } from 'lucide-vue-next'
import { computed, ref, watch } from 'vue'
import { cn } from '@/lib/utils'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { getTypeLabel, getTypeColor } from '@/utils/dataTypeHelpers'

interface Props {
  open: boolean
  upstreamNodes: UpstreamNode[]
  activePath?: string[]
}

const props = withDefaults(defineProps<Props>(), {
  activePath: () => [],
})

const emit = defineEmits<{
  (e: 'update:open', value: boolean): void
  (
    e: 'select',
    value: { nodeId: string; fieldPath?: string; dataType?: DataType },
  ): void
}>()

const internalActivePath = ref<string[]>([...props.activePath])

watch(
  () => props.activePath,
  (newPath) => {
    internalActivePath.value = [...newPath]
  },
)

const cascaderOptions = computed<CascaderOption[]>(() => {
  return buildCascaderOptions(props.upstreamNodes)
})

const currentLevelOptions = computed<CascaderOption[]>(() => {
  if (internalActivePath.value.length === 0) {
    return cascaderOptions.value
  }

  let currentOptions = cascaderOptions.value
  for (const pathValue of internalActivePath.value) {
    const found = currentOptions.find((opt) => opt.value === pathValue)
    if (found && found.children) {
      currentOptions = found.children
    } else {
      return []
    }
  }

  return currentOptions
})

const hasUpstreamNodes = computed(() => {
  return props.upstreamNodes.length > 0
})

function handlePopoverOpen(value: boolean) {
  emit('update:open', value)
  if (!value) {
    internalActivePath.value = []
  }
}

function handleOptionClick(option: CascaderOption) {
  if (option.children && option.children.length > 0) {
    internalActivePath.value = [...internalActivePath.value, option.value]
  }
}

function selectOption(option: CascaderOption) {
  const nodeId = internalActivePath.value[0] || option.value
  let fieldPath: string | undefined

  if (internalActivePath.value.length > 0) {
    const pathParts = internalActivePath.value.slice(1)
    if (option.value) {
      fieldPath =
        pathParts.length > 0
          ? `${pathParts.join('.')}.${option.value}`
          : option.value
    } else if (pathParts.length > 0) {
      fieldPath = pathParts.join('.')
    }
  } else if (option.value) {
    fieldPath = undefined
  }

  emit('select', {
    nodeId,
    fieldPath,
    dataType: option.dataType,
  })

  emit('update:open', false)
  internalActivePath.value = []
}

function goBack() {
  if (internalActivePath.value.length > 0) {
    internalActivePath.value = internalActivePath.value.slice(0, -1)
  }
}
</script>

<template>
  <Popover :open="open" @update:open="handlePopoverOpen">
    <PopoverTrigger as-child>
      <slot />
    </PopoverTrigger>
    <PopoverContent class="w-72 p-0" align="start">
      <div class="p-2">
        <div
          v-if="internalActivePath.length > 0"
          class="flex items-center gap-1 px-2 py-1.5 text-sm text-muted-foreground border-b mb-2 cursor-pointer hover:bg-accent rounded"
          @click="goBack"
        >
          <ChevronRight class="w-4 h-4 rotate-180" />
          <span>返回上一级</span>
        </div>

        <div
          v-if="!hasUpstreamNodes"
          class="px-2 py-4 text-sm text-muted-foreground text-center"
        >
          暂无上游节点，请先连接上游节点
        </div>

        <div v-else class="max-h-48 overflow-y-auto">
          <div
            v-for="option in currentLevelOptions"
            :key="option.value"
            :class="
              cn(
                'flex items-center justify-between px-2 py-1.5 text-sm rounded cursor-pointer',
                'hover:bg-accent hover:text-accent-foreground',
              )
            "
          >
            <div
              class="flex items-center gap-2 flex-1 min-w-0"
              @click="selectOption(option)"
            >
              <span class="truncate">{{ option.label }}</span>
              <span
                v-if="option.dataType"
                :class="
                  cn(
                    'px-1.5 py-0.5 text-xs rounded shrink-0',
                    getTypeColor(option.dataType),
                  )
                "
              >
                {{ getTypeLabel(option.dataType) }}
              </span>
            </div>
            <Button
              v-if="option.children && option.children.length > 0"
              variant="ghost"
              size="sm"
              class="p-0.5 shrink-0"
              title="展开子属性"
              @click.stop="handleOptionClick(option)"
            >
              <ChevronRight class="w-4 h-4 opacity-50" />
            </Button>
          </div>
        </div>
      </div>
    </PopoverContent>
  </Popover>
</template>
