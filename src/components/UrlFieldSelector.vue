<script setup lang="ts">
  import { DataType } from '@/types/model/node'
  import { X, Link2, FileInput } from 'lucide-vue-next'
  import { computed, ref, toRef } from 'vue'
  import { cn } from '@/lib/utils'
  import Input from './ui/input/Input.vue'
  import { useUpstreamNodes, type UpstreamNode } from '@/composables/useUpstreamNodes'
  import UpstreamNodeSelector from './UpstreamNodeSelector.vue'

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

  interface ParsedSegment {
    type: 'text' | 'reference'
    content: string
    nodeId?: string
    nodeLabel?: string
    propertyPath?: string
  }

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
      const node = upstreamNodes.value.find(n => n.id === nodeId)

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

  const handleSelect = (selection: { nodeId: string; fieldPath?: string; dataType?: DataType }) => {
    const { nodeId, fieldPath } = selection
    const reference = fieldPath ? `{{${nodeId}.${fieldPath}}}` : `{{${nodeId}}}`

    let baseValue = props.modelValue
    if (baseValue?.endsWith('{{')) {
      baseValue = baseValue.slice(0, -2)
    } else if (baseValue?.endsWith('{')) {
      baseValue = baseValue.slice(0, -1)
    }

    const newValue = baseValue ? `${baseValue}${reference}` : reference

    emit('update:modelValue', newValue)
    isOpen.value = false
  }

  const removeReference = (index: number) => {
    const newValue = parsedSegments.value
      .filter((_, i) => i !== index)
      .map(segment => segment.content)
      .join('')

    emit('update:modelValue', newValue)
  }

  const hasUpstreamNodes = computed(() => upstreamNodes.value.length > 0)

  const handleInput = (event: Event) => {
    const target = event.target as HTMLInputElement
    const value = target.value
    emit('update:modelValue', value)

    // 检测触发字符
    if (value.endsWith('{') || value.endsWith('{{')) {
      isOpen.value = true
    }
  }
</script>

<template>
  <div class="url-field-selector">
    <div class="flex flex-col gap-2">
      <div class="flex items-center gap-2">
        <div class="flex-1 relative">
          <Input :model-value="displayValue" placeholder="输入URL或选择上游节点属性..." class="text-sm pr-10" @input="handleInput" />
        </div>
        <UpstreamNodeSelector
          :open="isOpen"
          :upstream-nodes="upstreamNodes"
          @update:open="isOpen = $event"
          @select="handleSelect"
        >
          <button
            type="button"
            :class="cn('flex h-9 w-9 items-center justify-center rounded-md border border-input bg-background', 'hover:bg-accent hover:text-accent-foreground', 'focus:outline-none focus:ring-1 focus:ring-ring', 'transition-colors')"
            :disabled="!hasUpstreamNodes"
            :title="hasUpstreamNodes ? '选择节点属性' : '无上游节点'"
          >
            <Link2 class="w-4 h-4" :class="hasUpstreamNodes ? 'text-muted-foreground' : 'text-muted-foreground/50'" />
          </button>
        </UpstreamNodeSelector>
      </div>

      <div v-if="parsedSegments.length > 0" class="flex flex-wrap gap-1.5 p-2 bg-gray-50 rounded-md border break-all">
        <template v-for="(segment, index) in parsedSegments" :key="index">
          <span v-if="segment.type === 'text'" class="text-sm text-gray-700">
            {{ segment.content }}
          </span>
          <span v-else class="inline-flex items-center gap-1 px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
            <Link2 class="w-3 h-3" />
            <span
              >{{ segment.nodeLabel }}<span v-if="segment.propertyPath">.{{ segment.propertyPath }}</span></span
            >
            <button type="button" class="ml-0.5 hover:bg-blue-200 rounded-full p-0.5 transition-colors" @click="removeReference(index)">
              <X class="w-3 h-3" />
            </button>
          </span>
        </template>
      </div>
    </div>
  </div>
</template>
