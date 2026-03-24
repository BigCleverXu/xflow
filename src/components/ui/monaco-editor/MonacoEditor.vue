<script setup lang="ts">
import { ref, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { cn } from '@/lib/utils'
import type { SupportedLanguage } from '@/types/editor'
import EditorToolbar from './EditorToolbar.vue'
import { Button } from '@/components/ui/button'
import { Loader2, AlertCircle, X } from 'lucide-vue-next'
import { useMonacoEditor } from './useMonacoEditor'
import type { JsonSchema } from '@/types/schema'

interface MonacoEditorProps {
  modelValue: string
  language?: SupportedLanguage
  fieldKey?: string
  nodeType?: string
  readOnly?: boolean
  minHeight?: string
  maxHeight?: string
  class?: string
  placeholder?: string
  showToolbar?: boolean
  showHints?: boolean
  schema?: JsonSchema
}

const props = withDefaults(defineProps<MonacoEditorProps>(), {
  language: 'json',
  fieldKey: '',
  nodeType: '',
  readOnly: false,
  minHeight: '150px',
  maxHeight: '400px',
  class: '',
  placeholder: '',
  showToolbar: true,
  showHints: true,
  schema: undefined,
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
  (e: 'change', value: string): void
  (e: 'validate', errors: any[]): void
  (e: 'ready'): void
  (
    e: 'language-change',
    language: SupportedLanguage,
    bestPractices: string[],
  ): void
}>()

const onUpdateModelValue = (value: string) => emit('update:modelValue', value)
const onChange = (value: string) => emit('change', value)
const onValidate = (errors: any[]) => emit('validate', errors)
const onReady = () => emit('ready')
const onLanguageChange = (
  language: SupportedLanguage,
  bestPractices: string[],
) => emit('language-change', language, bestPractices)

const editorWrapper = ref<HTMLDivElement | null>(null)
const editorContainer = ref<HTMLDivElement | null>(null)

const {
  isLoading,
  loadError,
  isMaximized,
  isFormatting,
  currentFontSize,
  canUndo,
  canRedo,
  showHintPanel,
  currentBestPractices,
  initializeEditor,
  retryInit,
  setFontSize,
  getFontSize,
  setLanguage,
  dismissHintPanel,
  format,
  undo,
  redo,
  handleResize,
  cleanup,
  getEditor,
  getMonaco,
  focus,
  getValue,
  setValue,
  resizeEditor,
} = useMonacoEditor(
  {
    modelValue: props.modelValue,
    language: props.language,
    fieldKey: props.fieldKey,
    nodeType: props.nodeType,
    readOnly: props.readOnly,
    schema: props.schema,
  },
  {
    'update:modelValue': onUpdateModelValue,
    change: onChange,
    validate: onValidate,
    ready: onReady,
    'language-change': onLanguageChange,
  },
)

watch(
  () => props.modelValue,
  (newValue) => {
    setValue(newValue)
  },
)

watch(
  () => props.minHeight,
  () => {
    nextTick(() => resizeEditor())
  },
)

watch(
  () => props.maxHeight,
  () => {
    nextTick(() => resizeEditor())
  },
)

const computedContainerStyle = () => {
  if (isMaximized.value) {
    return {
      height: 'calc(100vh - 40px)',
      minHeight: 'calc(100vh - 40px)',
      maxHeight: 'calc(100vh - 40px)',
    }
  }
  return {
    minHeight: props.minHeight,
    maxHeight: props.maxHeight,
    height: props.minHeight,
  }
}

const handleToolbarFormat = () => {
  format()
}

const handleToolbarUndo = () => {
  undo()
}

const handleToolbarRedo = () => {
  redo()
}

const handleToggleMaximize = () => {
  isMaximized.value = !isMaximized.value
  nextTick(() => {
    resizeEditor()
  })
}

const handleFontSizeChange = (size: number) => {
  setFontSize(size)
}

let resizeObserver: ResizeObserver | null = null

defineExpose({
  focus,
  getValue,
  setValue,
  format,
  resizeEditor,
  getEditor,
  getMonaco,
  undo,
  redo,
  canUndo: () => canUndo.value,
  canRedo: () => canRedo.value,
  setFontSize,
  getFontSize,
  setLanguage,
})

onMounted(() => {
  nextTick(() => {
    initializeEditor(editorContainer.value)
  })

  if (editorContainer.value) {
    resizeObserver = new ResizeObserver(handleResize)
    resizeObserver.observe(editorContainer.value)
  }
})

onBeforeUnmount(() => {
  cleanup()

  if (resizeObserver) {
    resizeObserver.disconnect()
    resizeObserver = null
  }
})
</script>

<template>
  <div
    ref="editorWrapper"
    :class="
      cn(
        'monaco-editor-wrapper relative rounded-md border border-input overflow-hidden',
        isMaximized && 'fixed inset-0 z-50 rounded-none',
      )
    "
  >
    <EditorToolbar
      v-if="showToolbar && !isLoading && !loadError"
      :read-only="readOnly"
      :can-undo="canUndo"
      :can-redo="canRedo"
      :is-maximized="isMaximized"
      :is-formatting="isFormatting"
      :font-size="currentFontSize"
      @format="handleToolbarFormat"
      @undo="handleToolbarUndo"
      @redo="handleToolbarRedo"
      @toggle-maximize="handleToggleMaximize"
      @font-size-change="handleFontSizeChange"
    />

    <div
      ref="editorContainer"
      :class="cn('monaco-editor-container', props.class)"
      :style="computedContainerStyle()"
    ></div>

    <div
      v-if="isLoading"
      class="absolute inset-0 flex items-center justify-center bg-background/80 backdrop-blur-sm"
    >
      <div class="flex items-center gap-2 text-muted-foreground">
        <Loader2 class="h-4 w-4 animate-spin" />
        <span class="text-sm">加载编辑器...</span>
      </div>
    </div>

    <div
      v-if="loadError"
      class="absolute inset-0 flex items-center justify-center bg-destructive/10"
    >
      <div class="text-center p-4">
        <p class="text-sm text-destructive font-medium">编辑器加载失败</p>
        <p class="text-xs text-muted-foreground mt-1">{{ loadError }}</p>
        <Button variant="default" size="sm" class="mt-3" @click="retryInit"
          >重试</Button
        >
      </div>
    </div>

    <div
      v-if="!isLoading && !loadError && !modelValue && placeholder"
      class="absolute left-12 pointer-events-none text-muted-foreground text-sm"
      :class="{ 'top-12': showToolbar, 'top-2': !showToolbar }"
    >
      {{ placeholder }}
    </div>

    <Transition name="hint-slide">
      <div
        v-if="showHints && showHintPanel && currentBestPractices.length > 0"
        class="absolute bottom-0 left-0 right-0 z-10 pointer-events-auto"
      >
        <div
          class="mx-2 mb-2 p-3 rounded-lg border border-primary/30 bg-primary/5 backdrop-blur-sm shadow-lg"
        >
          <div class="flex items-start justify-between gap-2">
            <div class="flex-1">
              <div class="flex items-center gap-2 mb-2">
                <AlertCircle class="h-4 w-4 text-primary shrink-0" />
                <span class="text-xs font-semibold text-primary">代码提示</span>
              </div>
              <ul class="space-y-1">
                <li
                  v-for="(practice, index) in currentBestPractices"
                  :key="index"
                  class="flex items-start gap-2 text-xs text-foreground/80"
                >
                  <span class="text-primary mt-0.5">•</span>
                  <span>{{ practice }}</span>
                </li>
              </ul>
            </div>
            <Button
              variant="ghost"
              size="icon-sm"
              class="shrink-0"
              @click="dismissHintPanel"
            >
              <X class="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.monaco-editor-wrapper {
  background-color: var(--background);
  transition: all 0.3s ease;
}

.monaco-editor-container {
  width: 100%;
}

:deep(.monaco-editor) {
  padding-top: 0 !important;
}

:deep(.monaco-editor .margin) {
  background-color: transparent !important;
}

:deep(.monaco-editor .monaco-editor-background) {
  background-color: transparent !important;
}

.hint-slide-enter-active,
.hint-slide-leave-active {
  transition: all 0.3s ease;
}

.hint-slide-enter-from,
.hint-slide-leave-to {
  opacity: 0;
  transform: translateY(10px);
}

:deep(.monaco-editor .suggest-widget) {
  border-radius: 8px !important;
  border: 1px solid hsl(var(--border)) !important;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15) !important;
  overflow: hidden;
}

:deep(.monaco-editor .suggest-widget .monaco-list .monaco-list-row) {
  transition: background-color 0.15s ease;
}

:deep(.monaco-editor .suggest-widget .monaco-list .monaco-list-row.focused) {
  background-color: hsl(var(--primary) / 0.1) !important;
}

:deep(
  .monaco-editor
    .suggest-widget
    .monaco-list
    .monaco-list-row:hover:not(.focused)
) {
  background-color: hsl(var(--accent) / 0.5) !important;
}

:deep(.monaco-editor .suggest-widget .details) {
  border-left: 1px solid hsl(var(--border)) !important;
  background-color: hsl(var(--background) / 0.95) !important;
}

:deep(.monaco-editor .suggest-widget .header) {
  border-bottom: 1px solid hsl(var(--border)) !important;
  background-color: hsl(var(--muted) / 0.3) !important;
  padding: 4px 8px !important;
}

:deep(.monaco-editor .suggest-widget .header .title) {
  color: hsl(var(--foreground)) !important;
  font-weight: 600 !important;
}

:deep(.monaco-editor .suggest-widget .monaco-icon-label) {
  color: hsl(var(--foreground)) !important;
}

:deep(
  .monaco-editor
    .suggest-widget
    .monaco-icon-label
    .monaco-icon-label-container
    .monaco-icon-name-container
) {
  color: hsl(var(--foreground)) !important;
}

:deep(
  .monaco-editor
    .suggest-widget
    .monaco-icon-label
    .monaco-icon-label-container
    .monaco-icon-description-container
) {
  color: hsl(var(--muted-foreground)) !important;
}

:deep(
  .monaco-editor .suggest-widget .monaco-list .monaco-list-row .suggest-icon
) {
  padding: 2px 4px !important;
  border-radius: 4px !important;
  margin-right: 6px !important;
}

:deep(
  .monaco-editor
    .suggest-widget
    .monaco-list
    .monaco-list-row
    .suggest-icon::before
) {
  filter: brightness(1.1);
}

:deep(.monaco-editor .suggest-widget.docs-side) {
  border-radius: 8px !important;
}

:deep(.monaco-editor .suggest-widget .monaco-list .monaco-list-row .highlight) {
  background-color: hsl(var(--primary) / 0.3) !important;
  color: hsl(var(--primary)) !important;
  font-weight: 600 !important;
  padding: 0 2px !important;
  border-radius: 2px !important;
}

:deep(
  .monaco-editor
    .suggest-widget
    .monaco-list
    .monaco-list-row.focused
    .highlight
) {
  background-color: hsl(var(--primary) / 0.4) !important;
}

:deep(.monaco-editor .suggest-widget .monaco-scrollable-element) {
  scrollbar-width: thin;
  scrollbar-color: hsl(var(--border)) transparent;
}

:deep(
  .monaco-editor .suggest-widget .monaco-scrollable-element::-webkit-scrollbar
) {
  width: 6px;
}

:deep(
  .monaco-editor
    .suggest-widget
    .monaco-scrollable-element::-webkit-scrollbar-track
) {
  background: transparent;
}

:deep(
  .monaco-editor
    .suggest-widget
    .monaco-scrollable-element::-webkit-scrollbar-thumb
) {
  background-color: hsl(var(--border));
  border-radius: 3px;
}
</style>
