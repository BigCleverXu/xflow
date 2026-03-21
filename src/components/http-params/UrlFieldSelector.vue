<script setup lang="ts">
import DOMPurify from 'dompurify'
import { DataType } from '@/types/model/node'
import { Link2 } from 'lucide-vue-next'
import { computed, ref, toRef, nextTick, watch } from 'vue'
import { Button } from '@/components/ui/button'
import { useUpstreamNodes } from '@/composables/useUpstreamNodes'
import UpstreamNodeSelector from '@/components/selectors/UpstreamNodeSelector.vue'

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
const editorRef = ref<HTMLDivElement | null>(null)
const isEditorEmpty = ref(true)
const isEditorInitialized = ref(false)

const hasUpstreamNodes = computed(() => upstreamNodes.value.length > 0)

const checkEditorEmpty = () => {
  if (!editorRef.value) return
  const text = editorRef.value.textContent || ''
  isEditorEmpty.value = text.trim() === ''
}

const initEditorContent = () => {
  if (!editorRef.value) return

  if (props.modelValue && !isEditorInitialized.value) {
    const segments = parseContent(props.modelValue)
    let html = ''

    for (const segment of segments) {
      if (segment.type === 'text') {
        html += segment.content
      } else {
        const span = document.createElement('span')
        span.className = 'node-ref'
        span.setAttribute('contenteditable', 'false')
        span.setAttribute('data-node-id', segment.nodeId || '')
        if (segment.propertyPath) {
          span.setAttribute('data-field-path', segment.propertyPath)
        }
        span.textContent =
          segment.nodeLabel +
          (segment.propertyPath ? '.' + segment.propertyPath : '')
        html += span.outerHTML
      }
    }

    const sanitizedHtml = DOMPurify.sanitize(html, {
      ALLOWED_TAGS: ['span'],
      ALLOWED_ATTR: [
        'class',
        'contenteditable',
        'data-node-id',
        'data-field-path',
      ],
    })
    editorRef.value.innerHTML = sanitizedHtml
    checkEditorEmpty()
    isEditorInitialized.value = true
  }
}

watch(
  () => props.modelValue,
  () => {
    nextTick(() => {
      if (editorRef.value) {
        initEditorContent()
      }
    })
  },
  { immediate: true },
)

const parseContent = (content: string) => {
  const segments: Array<{
    type: 'text' | 'reference'
    content: string
    nodeId?: string
    nodeLabel?: string
    propertyPath?: string
  }> = []
  const regex = /\{\{([^}]+)\}\}/g
  let lastIndex = 0
  let match

  while ((match = regex.exec(content)) !== null) {
    if (match.index > lastIndex) {
      segments.push({
        type: 'text',
        content: content.slice(lastIndex, match.index),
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
      propertyPath,
    })

    lastIndex = match.index + match[0].length
  }

  if (lastIndex < content.length) {
    segments.push({
      type: 'text',
      content: content.slice(lastIndex),
    })
  }

  return segments
}

const syncContentToModelValue = () => {
  if (!editorRef.value) return

  const content = editorRef.value.innerHTML

  const regex = /\{\{([^}]+)\}\}/g
  let result = ''
  let match
  const tempDiv = document.createElement('div')
  tempDiv.innerHTML = content

  const walkNodes = (node: Node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent || ''
      let searchIndex = 0
      while ((match = regex.exec(text)) !== null) {
        if (match.index > searchIndex) {
          result += text.slice(searchIndex, match.index)
        }
        result += match[0]
        searchIndex = match.index + match[0].length
      }
      if (searchIndex < text.length) {
        result += text.slice(searchIndex)
      }
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      const el = node as HTMLElement
      if (el.classList?.contains('node-ref')) {
        const nodeId = el.getAttribute('data-node-id')
        const fieldPath = el.getAttribute('data-field-path')
        if (nodeId) {
          result += `{{${nodeId}${fieldPath ? '.' + fieldPath : ''}}}`
        }
      } else {
        for (const child of Array.from(node.childNodes)) {
          walkNodes(child)
        }
      }
    }
  }

  for (const child of Array.from(tempDiv.childNodes)) {
    walkNodes(child)
  }

  emit('update:modelValue', result)
}

const handleInput = (event: Event) => {
  syncContentToModelValue()
  checkEditorEmpty()

  const target = event.target as HTMLDivElement
  const textContent = target.textContent || ''

  if (textContent.endsWith('{') || textContent.endsWith('{{')) {
    isOpen.value = true
  }
}

const handleSelect = (selection: {
  nodeId: string
  fieldPath?: string
  dataType?: DataType
}) => {
  const { nodeId, fieldPath } = selection
  const node = upstreamNodes.value.find((n) => n.id === nodeId)
  const nodeLabel = node?.label || nodeId
  const displayText = fieldPath ? `${nodeLabel}.${fieldPath}` : nodeLabel

  const reference = fieldPath ? `{{${nodeId}.${fieldPath}}}` : `{{${nodeId}}}`

  let baseContent = editorRef.value?.innerHTML || ''
  if (baseContent.endsWith('{{')) {
    baseContent = baseContent.slice(0, -2)
  } else if (baseContent.endsWith('{')) {
    baseContent = baseContent.slice(0, -1)
  }

  const span = document.createElement('span')
  span.className = 'node-ref'
  span.setAttribute('contenteditable', 'false')
  span.setAttribute('data-node-id', nodeId)
  if (fieldPath) {
    span.setAttribute('data-field-path', fieldPath)
  }
  span.textContent = displayText

  if (!editorRef.value) {
    emit('update:modelValue', reference)
    isOpen.value = false
    return
  }

  const sanitizedContent = DOMPurify.sanitize(baseContent + span.outerHTML, {
    ALLOWED_TAGS: ['span'],
    ALLOWED_ATTR: [
      'class',
      'contenteditable',
      'data-node-id',
      'data-field-path',
    ],
  })
  editorRef.value.innerHTML = sanitizedContent

  editorRef.value.focus()

  const range = document.createRange()
  const sel = window.getSelection()
  range.selectNodeContents(editorRef.value)
  range.collapse(false)
  sel?.removeAllRanges()
  sel?.addRange(range)

  nextTick(() => {
    syncContentToModelValue()
    checkEditorEmpty()
  })

  isOpen.value = false
}

const handleKeyDown = (event: KeyboardEvent) => {
  if (!editorRef.value) return

  const selection = window.getSelection()
  if (!selection || selection.rangeCount === 0) return

  const range = selection.getRangeAt(0)

  if (event.key === 'Backspace') {
    const node = range.startContainer
    if (node.nodeType === Node.TEXT_NODE) {
      const parent = node.parentElement
      if (parent?.classList.contains('node-ref')) {
        event.preventDefault()
        parent.remove()
        syncContentToModelValue()
        checkEditorEmpty()
        return
      }

      if (range.startOffset === 0) {
        const prevSibling = (node.parentElement as HTMLElement)
          ?.previousSibling as HTMLElement | null
        if (prevSibling?.classList?.contains('node-ref')) {
          event.preventDefault()
          prevSibling.remove()
          syncContentToModelValue()
          checkEditorEmpty()
        }
      }
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      const el = node as HTMLElement
      if (el.classList?.contains('node-ref')) {
        event.preventDefault()
        el.remove()
        syncContentToModelValue()
        checkEditorEmpty()
      }
    }
  }

  if (event.key === 'Delete') {
    const node = range.endContainer
    if (node.nodeType === Node.TEXT_NODE) {
      const parent = node.parentElement
      if (parent?.classList.contains('node-ref')) {
        event.preventDefault()
        parent.remove()
        syncContentToModelValue()
        checkEditorEmpty()
        return
      }

      const textLength = node.textContent?.length || 0
      if (range.endOffset >= textLength) {
        const nextSibling = (node.parentElement as HTMLElement)
          ?.nextSibling as HTMLElement | null
        if (nextSibling?.classList?.contains('node-ref')) {
          event.preventDefault()
          nextSibling.remove()
          syncContentToModelValue()
          checkEditorEmpty()
        }
      }
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      const el = node as HTMLElement
      if (el.classList?.contains('node-ref')) {
        event.preventDefault()
        el.remove()
        syncContentToModelValue()
      }
    }
  }
}

const removeReference = (nodeId: string, fieldPath?: string) => {
  if (!editorRef.value) return

  const spans = editorRef.value.querySelectorAll('.node-ref')
  spans.forEach((span) => {
    const el = span as HTMLElement
    if (el.getAttribute('data-node-id') === nodeId) {
      if (!fieldPath || el.getAttribute('data-field-path') === fieldPath) {
        el.remove()
      }
    }
  })

  syncContentToModelValue()
  checkEditorEmpty()
}

const vEditorFocus = {
  mounted(el: HTMLDivElement) {
    el.focus()
  },
}

defineExpose({
  removeReference,
})
</script>

<template>
  <div class="url-field-selector">
    <div class="flex flex-col gap-2">
      <div class="flex items-center gap-2">
        <div class="flex-1 relative">
          <div
            ref="editorRef"
            v-editor-focus
            contenteditable="true"
            class="min-h-[36px] px-3 py-2 text-sm border rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
            :class="[
              hasUpstreamNodes
                ? 'cursor-text'
                : 'cursor-not-allowed opacity-50',
              isEditorEmpty && hasUpstreamNodes ? 'show-placeholder' : '',
            ]"
            :data-placeholder="
              hasUpstreamNodes ? '输入URL或选择上游节点属性...' : '无上游节点'
            "
            @input="handleInput"
            @keydown="handleKeyDown"
          ></div>
        </div>
        <UpstreamNodeSelector
          :open="isOpen"
          :upstream-nodes="upstreamNodes"
          @update:open="isOpen = $event"
          @select="handleSelect"
        >
          <Button
            variant="ghost"
            size="sm"
            :disabled="!hasUpstreamNodes"
            :title="hasUpstreamNodes ? '选择节点属性' : '无上游节点'"
          >
            <Link2
              class="w-4 h-4"
              :class="
                hasUpstreamNodes
                  ? 'text-muted-foreground'
                  : 'text-muted-foreground/50'
              "
            />
          </Button>
        </UpstreamNodeSelector>
      </div>
    </div>
  </div>
</template>

<style scoped>
.url-field-selector [contenteditable='true'].show-placeholder:empty:before,
.url-field-selector [contenteditable='true'].show-placeholder:before {
  content: attr(data-placeholder);
  color: hsl(var(--muted-foreground) / 0.5);
  pointer-events: none;
  position: absolute;
  left: 0.75rem;
  top: 50%;
  transform: translateY(-50%);
}

.url-field-selector :deep(.node-ref) {
  display: inline-flex;
  align-items: center;
  gap: 0.125rem;
  padding: 0.125rem 0.5rem;
  background-color: hsl(213 94% 93%);
  color: hsl(215 90% 40%);
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 500;
  margin: 0 0.125rem;
  user-select: none;
}

.url-field-selector :deep(.node-ref[data-field-path]) {
  padding: 0 0.75rem;
}
</style>
