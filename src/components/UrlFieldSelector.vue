<script setup lang="ts">
import type { OutputProperty } from '@/types/model/node'
import { DataType } from '@/types/model/node'
import { ChevronDown, ChevronRight, X, Link2, FileInput } from 'lucide-vue-next'
import { computed, ref, toRef } from 'vue'
import { cn } from '@/lib/utils'
import Input from './ui/input/Input.vue'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { getTypeLabel, getTypeColor } from '@/utils/dataTypeHelpers'
import { useUpstreamNodes, type UpstreamNode, type CascaderOption, buildCascaderOptions } from '@/composables/useUpstreamNodes'

interface Props {
  modelValue: string
  lf: any
  nodeId: string
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
}>()

const lfRef = toRef(props, 'lf')
const nodeIdRef = toRef(props, 'nodeId')

const { upstreamNodes } = useUpstreamNodes(lfRef, nodeIdRef)

const isOpen = ref(false)
const activePath = ref<string[]>([])

interface ParsedSegment {
  type: 'text' | 'reference'
  content: string
  nodeId?: string
  nodeLabel?: string
  propertyPath?: string
}

const cascaderOptions = computed<CascaderOption[]>(() => {
  return buildCascaderOptions(upstreamNodes.value)
})

const currentLevelOptions = computed<CascaderOption[]>(() => {
  if (activePath.value.length === 0) {
    return cascaderOptions.value
  }

  let currentOptions = cascaderOptions.value
  for (const pathValue of activePath.value) {
    const found = currentOptions.find((opt) => opt.value === pathValue)
    if (found && found.children) {
      currentOptions = found.children
    } else {
      return []
    }
  }

  return currentOptions
})

const parsedSegments = computed<ParsedSegment[]>(() => {
  if (!props.modelValue) return []

  const segments: ParsedSegment[] = []
  const regex = /\{\{([^}]+)\}\}/g
  let lastIndex = 0
  let match

  while ((match = regex.exec(props.modelValue)) !== null) {
    if (match.index > lastIndex) {
      segments.push({
        type: 'text',
        content: props.modelValue.slice(lastIndex, match.index)
      })
    }

    const reference = match[1].trim()
    const [nodeId, ...propertyParts] = reference.split('.')
    const propertyPath = propertyParts.join('.')
    const node = upstreamNodes.value.find((n) => n.id === nodeId)

    segments.push({
      type: 'reference',
      content: match[0],
      nodeId,
      nodeLabel: node?.label || nodeId,
      propertyPath
    })

    lastIndex = match.index + match[0].length
  }

  if (lastIndex < props.modelValue.length) {
    segments.push({
      type: 'text',
      content: props.modelValue.slice(lastIndex)
    })
  }

  return segments
})

const displayValue = computed(() => {
  return props.modelValue || ''
})

const handleOptionClick = (option: CascaderOption) => {
  if (option.children && option.children.length > 0) {
    activePath.value = [...activePath.value, option.value]
  } else {
    selectOption(option)
  }
}

const selectOption = (option: CascaderOption) => {
  const nodeId = activePath.value[0] || option.value
  const propertyPath = activePath.value.length > 1 ? activePath.value[1] : option.value

  const reference = `{{${nodeId}.${propertyPath}}}`
  
  let baseValue = props.modelValue
  if (baseValue?.endsWith('{{')) {
    baseValue = baseValue.slice(0, -2)
  } else if (baseValue?.endsWith('{')) {
    baseValue = baseValue.slice(0, -1)
  }
  
  const newValue = baseValue ? `${baseValue}${reference}` : reference

  emit('update:modelValue', newValue)
  isOpen.value = false
  resetState()
}

const removeReference = (index: number) => {
  const newValue = parsedSegments.value
    .filter((_, i) => i !== index)
    .map(segment => segment.content)
    .join('')

  emit('update:modelValue', newValue)
}

const handleInputChange = (event: Event) => {
  const target = event.target as HTMLInputElement
  emit('update:modelValue', target.value)
}

const resetState = () => {
  activePath.value = []
}

const goBack = () => {
  if (activePath.value.length > 0) {
    activePath.value = activePath.value.slice(0, -1)
  }
}

const hasUpstreamNodes = computed(() => upstreamNodes.value.length > 0)

const checkForTriggerChar = (value: string) => {
  if (value.endsWith('{') || value.endsWith('{{')) {
    isOpen.value = true
    activePath.value = []
  }
}

const handleInput = (event: Event) => {
  const target = event.target as HTMLInputElement
  const value = target.value
  emit('update:modelValue', value)
  checkForTriggerChar(value)
}
</script>

<template>
  <div class="url-field-selector">
    <div class="flex flex-col gap-2">
      <div class="flex items-center gap-2">
        <div class="flex-1 relative">
          <Input
            :model-value="displayValue"
            placeholder="输入URL或选择上游节点属性..."
            class="text-sm pr-10"
            @input="handleInput"
          />
        </div>
        <Popover v-model:open="isOpen">
          <PopoverTrigger as-child>
            <button
              type="button"
              :class="cn(
                'flex h-9 w-9 items-center justify-center rounded-md border border-input bg-background',
                'hover:bg-accent hover:text-accent-foreground',
                'focus:outline-none focus:ring-1 focus:ring-ring',
                'transition-colors'
              )"
              :disabled="!hasUpstreamNodes"
              :title="hasUpstreamNodes ? '选择节点属性' : '无上游节点'"
            >
              <Link2 class="w-4 h-4" :class="hasUpstreamNodes ? 'text-muted-foreground' : 'text-muted-foreground/50'" />
            </button>
          </PopoverTrigger>
          <PopoverContent class="w-72 p-0" align="end">
            <div class="p-2">
              <div
                v-if="activePath.length > 0"
                class="flex items-center gap-1 px-2 py-1.5 text-sm text-muted-foreground border-b mb-2 cursor-pointer hover:bg-accent rounded"
                @click="goBack"
              >
                <ChevronRight class="w-4 h-4 rotate-180" />
                <span>返回上一级</span>
              </div>

              <div v-if="!hasUpstreamNodes" class="flex flex-col items-center justify-center py-6">
                <FileInput class="w-8 h-8 text-muted-foreground/50 mb-2" />
                <p class="text-sm text-muted-foreground">暂无上游节点</p>
                <p class="text-xs text-muted-foreground/70">请先连接上游节点</p>
              </div>

              <div v-else class="max-h-48 overflow-y-auto">
                <div
                  v-for="option in currentLevelOptions"
                  :key="option.value"
                  :class="cn(
                    'flex items-center justify-between px-2 py-1.5 text-sm rounded cursor-pointer',
                    'hover:bg-accent hover:text-accent-foreground'
                  )"
                  @click="handleOptionClick(option)"
                >
                  <div class="flex items-center gap-2 flex-1 min-w-0">
                    <span class="truncate">{{ option.label }}</span>
                    <span
                      v-if="option.dataType"
                      :class="cn('text-xs px-1.5 py-0.5 rounded shrink-0', getTypeColor(option.dataType))"
                    >
                      {{ getTypeLabel(option.dataType) }}
                    </span>
                  </div>
                  <ChevronRight
                    v-if="option.children && option.children.length > 0"
                    class="w-4 h-4 opacity-50 shrink-0"
                  />
                </div>
              </div>
            </div>
          </PopoverContent>
        </Popover>
      </div>

      <div v-if="parsedSegments.length > 0" class="flex flex-wrap gap-1.5 p-2 bg-gray-50 rounded-md border">
        <template v-for="(segment, index) in parsedSegments" :key="index">
          <span
            v-if="segment.type === 'text'"
            class="text-sm text-gray-700"
          >
            {{ segment.content }}
          </span>
          <span
            v-else
            class="inline-flex items-center gap-1 px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full text-xs font-medium"
          >
            <Link2 class="w-3 h-3" />
            <span>{{ segment.nodeLabel }}<span v-if="segment.propertyPath">.{{ segment.propertyPath }}</span></span>
            <button
              type="button"
              class="ml-0.5 hover:bg-blue-200 rounded-full p-0.5 transition-colors"
              @click="removeReference(index)"
            >
              <X class="w-3 h-3" />
            </button>
          </span>
        </template>
      </div>
    </div>
  </div>
</template>
