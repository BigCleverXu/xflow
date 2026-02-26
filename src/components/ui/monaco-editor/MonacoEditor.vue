<script setup lang="ts">
  import type { editor, Uri } from 'monaco-editor'
  import { ref, shallowRef, watch, onMounted, onBeforeUnmount, nextTick, computed } from 'vue'
  import loader from '@monaco-editor/loader'
  import { cn } from '@/lib/utils'
  import type { SupportedLanguage, EditorThemeName } from './types'
  import { FONT_SIZE_DEFAULT, FONT_SIZE_MIN, FONT_SIZE_MAX } from './types'
  import { getEditorOptions } from './editor-config'
  import { registerAllLanguages, getLanguageFromField } from './languages'
  import { defineAllThemes } from './themes'
  import { languageCompletionConfigs, getBestPractices } from './completions'
  import EditorToolbar from './EditorToolbar.vue'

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
  }

  const props = withDefaults(defineProps<MonacoEditorProps>(), {
    language: 'json',
    readOnly: false,
    minHeight: '150px',
    maxHeight: '400px',
    placeholder: '',
    showToolbar: true,
    showHints: true
  })

  const emit = defineEmits<{
    (e: 'update:modelValue', value: string): void
    (e: 'change', value: string): void
    (e: 'validate', errors: editor.IMarker[]): void
    (e: 'ready'): void
    (e: 'language-change', language: SupportedLanguage, bestPractices: string[]): void
  }>()

  const editorContainer = ref<HTMLDivElement | null>(null)
  const editorWrapper = ref<HTMLDivElement | null>(null)
  const editorInstance = shallowRef<editor.IStandaloneCodeEditor | null>(null)
  const monacoInstance = shallowRef<typeof import('monaco-editor') | null>(null)
  const modelInstance = shallowRef<editor.ITextModel | null>(null)
  const isLoading = ref(true)
  const loadError = ref<string | null>(null)
  const isInitializing = ref(false)
  const isDisposed = ref(false)
  const isMaximized = ref(false)
  const isFormatting = ref(false)
  const currentFontSize = ref(FONT_SIZE_DEFAULT)
  const currentLanguage = ref<SupportedLanguage>(props.language)
  const currentTheme = ref<EditorThemeName>('dark')
  const canUndo = ref(false)
  const canRedo = ref(false)
  const showHintPanel = ref(false)
  const currentBestPractices = ref<string[]>([])
  const hintPanelTimeout = ref<ReturnType<typeof setTimeout> | null>(null)

  const resolvedLanguage = computed(() => {
    if (currentLanguage.value && currentLanguage.value !== 'plaintext') {
      return currentLanguage.value
    }
    if (props.fieldKey) {
      return getLanguageFromField(props.fieldKey, props.nodeType)
    }
    return currentLanguage.value
  })

  const containerStyle = computed(() => {
    if (isMaximized.value) {
      return {
        height: 'calc(100vh - 40px)',
        minHeight: 'calc(100vh - 40px)',
        maxHeight: 'calc(100vh - 40px)'
      }
    }
    return {
      minHeight: props.minHeight,
      maxHeight: props.maxHeight,
      height: props.minHeight
    }
  })

  const createModel = (monaco: typeof import('monaco-editor'), value: string, language: SupportedLanguage): editor.ITextModel => {
    return monaco.editor.createModel(value || '', language)
  }

  const initializeEditor = async () => {
    if (!editorContainer.value || isInitializing.value || isDisposed.value) return

    const abortController = new AbortController()
    const timeoutId = setTimeout(() => {
      abortController.abort()
    }, 30000)

    isInitializing.value = true
    isLoading.value = true
    loadError.value = null

    try {
      const monaco = await loader.init()

      if (abortController.signal.aborted || isDisposed.value) {
        return
      }

      monacoInstance.value = monaco

      defineAllThemes(monaco)
      registerAllLanguages(monaco)
      const model = createModel(monaco, props.modelValue || '', resolvedLanguage.value)
      modelInstance.value = model

      const options: editor.IStandaloneEditorConstructionOptions = {
        ...getEditorOptions(resolvedLanguage.value),
        theme: currentTheme.value,
        readOnly: props.readOnly,
        fontSize: currentFontSize.value
      }

      const editor = monaco.editor.create(editorContainer.value, options)
      editorInstance.value = editor

      editor.setModel(model)

      editor.onDidChangeModelContent(() => {
        const value = editor.getValue()
        emit('update:modelValue', value)
        emit('change', value)
        updateUndoRedoState()
      })

      monaco.editor.onDidChangeMarkers((uris: Uri[]) => {
        const currentModel = editor.getModel()
        if (currentModel && uris.some((uri: Uri) => uri.toString() === currentModel.uri.toString())) {
          const markers = monaco.editor.getModelMarkers({ resource: currentModel.uri })
          emit('validate', markers)
        }
      })

      isLoading.value = false
      emit('ready')
    } catch (error) {
      if (isDisposed.value) return

      isLoading.value = false
      if (abortController.signal.aborted) {
        loadError.value = '编辑器加载超时，请重试'
      } else {
        loadError.value = error instanceof Error ? error.message : '编辑器加载失败'
      }
      console.error('Monaco Editor initialization failed:', error)
    } finally {
      clearTimeout(timeoutId)
      isInitializing.value = false
    }
  }

  const updateUndoRedoState = () => {
    if (!editorInstance.value) return
    const model = editorInstance.value.getModel()
    if (model) {
      canUndo.value = editorInstance.value.getModel()?.canUndo() ?? false
      canRedo.value = editorInstance.value.getModel()?.canRedo() ?? false
    }
  }

  const updateValue = (value: string) => {
    if (!editorInstance.value || !modelInstance.value) return

    const currentValue = modelInstance.value.getValue()
    if (currentValue !== value) {
      modelInstance.value.setValue(value || '')
    }
  }

  const updateLanguage = (language: SupportedLanguage) => {
    if (!monacoInstance.value || !modelInstance.value || !editorInstance.value) return

    monacoInstance.value.editor.setModelLanguage(modelInstance.value, language)

    const options = getEditorOptions(language)
    editorInstance.value.updateOptions(options)

    if (languageCompletionConfigs[language]?.snippets.length) {
      setTimeout(() => {
        if (editorInstance.value && !isDisposed.value) {
          editorInstance.value.trigger('language-change', 'editor.action.triggerSuggest', {})
        }
      }, 50)
    }
  }

  const updateTheme = (theme: EditorThemeName) => {
    if (!monacoInstance.value) return

    monacoInstance.value.editor.setTheme(theme)
  }

  const updateReadOnly = (readOnly: boolean) => {
    if (!editorInstance.value) return

    editorInstance.value.updateOptions({ readOnly })
  }

  const retryInit = () => {
    loadError.value = null
    isLoading.value = true
    nextTick(() => {
      initializeEditor()
    })
  }

  watch(
    () => props.modelValue,
    newValue => {
      updateValue(newValue)
    }
  )

  watch(
    () => props.language,
    newLang => {
      currentLanguage.value = newLang
      updateLanguage(resolvedLanguage.value)
    }
  )

  watch(resolvedLanguage, newLang => {
    updateLanguage(newLang)
  })

  watch(
    () => props.readOnly,
    newReadOnly => {
      updateReadOnly(newReadOnly)
    }
  )

  const resizeEditor = () => {
    if (editorInstance.value) {
      editorInstance.value.layout()
    }
  }

  const focus = () => {
    editorInstance.value?.focus()
  }

  const getValue = (): string => {
    return modelInstance.value?.getValue() || ''
  }

  const setValue = (value: string) => {
    updateValue(value)
  }

  const format = async () => {
    if (editorInstance.value) {
      isFormatting.value = true
      try {
        await editorInstance.value.getAction('editor.action.formatDocument')?.run()
      } finally {
        isFormatting.value = false
      }
    }
  }

  const undo = () => {
    if (editorInstance.value) {
      editorInstance.value.trigger('toolbar', 'undo', null)
      updateUndoRedoState()
    }
  }

  const redo = () => {
    if (editorInstance.value) {
      editorInstance.value.trigger('toolbar', 'redo', null)
      updateUndoRedoState()
    }
  }

  const setFontSize = (size: number) => {
    if (!editorInstance.value) return
    const clampedSize = Math.min(FONT_SIZE_MAX, Math.max(FONT_SIZE_MIN, size))
    currentFontSize.value = clampedSize
    editorInstance.value.updateOptions({ fontSize: clampedSize })
  }

  const getFontSize = (): number => {
    return currentFontSize.value
  }

  const setLanguage = (language: SupportedLanguage) => {
    currentLanguage.value = language
    updateLanguage(language)
    const bestPractices = getBestPractices(language)
    currentBestPractices.value = bestPractices
    emit('language-change', language, bestPractices)

    if (props.showHints && bestPractices.length > 0) {
      showHintPanel.value = true
      if (hintPanelTimeout.value) {
        clearTimeout(hintPanelTimeout.value)
      }
      hintPanelTimeout.value = setTimeout(() => {
        showHintPanel.value = false
      }, 5000)
    }
  }

  const dismissHintPanel = () => {
    showHintPanel.value = false
    if (hintPanelTimeout.value) {
      clearTimeout(hintPanelTimeout.value)
      hintPanelTimeout.value = null
    }
  }

  const setTheme = (theme: EditorThemeName) => {
    currentTheme.value = theme
    updateTheme(theme)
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

  const handleLanguageChange = (language: SupportedLanguage) => {
    setLanguage(language)
  }

  const handleFontSizeChange = (size: number) => {
    setFontSize(size)
  }

  defineExpose({
    focus,
    getValue,
    setValue,
    format,
    resizeEditor,
    getEditor: () => editorInstance.value,
    getMonaco: () => monacoInstance.value,
    undo,
    redo,
    canUndo: () => canUndo.value,
    canRedo: () => canRedo.value,
    setFontSize,
    getFontSize,
    setLanguage
  })

  let resizeObserver: ResizeObserver | null = null
  let resizeDebounceTimer: ReturnType<typeof setTimeout> | null = null

  const handleResize = () => {
    if (resizeDebounceTimer) {
      clearTimeout(resizeDebounceTimer)
    }
    resizeDebounceTimer = setTimeout(() => {
      resizeEditor()
    }, 100)
  }

  onMounted(() => {
    nextTick(() => {
      initializeEditor()
    })

    if (editorContainer.value) {
      resizeObserver = new ResizeObserver(handleResize)
      resizeObserver.observe(editorContainer.value)
    }
  })

  onBeforeUnmount(() => {
    isDisposed.value = true

    if (hintPanelTimeout.value) {
      clearTimeout(hintPanelTimeout.value)
      hintPanelTimeout.value = null
    }

    if (resizeDebounceTimer) {
      clearTimeout(resizeDebounceTimer)
      resizeDebounceTimer = null
    }

    if (resizeObserver) {
      resizeObserver.disconnect()
      resizeObserver = null
    }

    if (modelInstance.value) {
      modelInstance.value.dispose()
      modelInstance.value = null
    }

    if (editorInstance.value) {
      editorInstance.value.dispose()
      editorInstance.value = null
    }

    monacoInstance.value = null
  })
</script>

<template>
  <div ref="editorWrapper" :class="cn('monaco-editor-wrapper relative rounded-md border border-input overflow-hidden', isMaximized && 'fixed inset-0 z-50 rounded-none')">
    <EditorToolbar
      v-if="showToolbar && !isLoading && !loadError"
      :language="currentLanguage"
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
      @language-change="handleLanguageChange"
      @font-size-change="handleFontSizeChange"
    />

    <div ref="editorContainer" :class="cn('monaco-editor-container', props.class)" :style="containerStyle"></div>

    <div v-if="isLoading" class="absolute inset-0 flex items-center justify-center bg-background/80 backdrop-blur-sm">
      <div class="flex items-center gap-2 text-muted-foreground">
        <svg class="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <span class="text-sm">加载编辑器...</span>
      </div>
    </div>

    <div v-if="loadError" class="absolute inset-0 flex items-center justify-center bg-destructive/10">
      <div class="text-center p-4">
        <p class="text-sm text-destructive font-medium">编辑器加载失败</p>
        <p class="text-xs text-muted-foreground mt-1">{{ loadError }}</p>
        <button @click="retryInit" class="mt-3 px-3 py-1.5 text-xs font-medium rounded-md bg-primary text-primary-foreground hover:bg-primary/90 transition-colors">重试</button>
      </div>
    </div>

    <div v-if="!isLoading && !loadError && !modelValue && placeholder" class="absolute left-12 pointer-events-none text-muted-foreground text-sm" :class="{ 'top-12': showToolbar, 'top-2': !showToolbar }">
      {{ placeholder }}
    </div>

    <Transition name="hint-slide">
      <div v-if="showHintPanel && currentBestPractices.length > 0" class="absolute bottom-0 left-0 right-0 z-10 pointer-events-auto">
        <div class="mx-2 mb-2 p-3 rounded-lg border border-primary/30 bg-primary/5 backdrop-blur-sm shadow-lg">
          <div class="flex items-start justify-between gap-2">
            <div class="flex-1">
              <div class="flex items-center gap-2 mb-2">
                <svg class="h-4 w-4 text-primary flex-shrink-0" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span class="text-xs font-semibold text-primary">代码提示</span>
              </div>
              <ul class="space-y-1">
                <li v-for="(practice, index) in currentBestPractices" :key="index" class="flex items-start gap-2 text-xs text-foreground/80">
                  <span class="text-primary mt-0.5">•</span>
                  <span>{{ practice }}</span>
                </li>
              </ul>
            </div>
            <button class="flex-shrink-0 p-1 rounded hover:bg-primary/10 transition-colors" @click="dismissHintPanel">
              <svg class="h-4 w-4 text-muted-foreground hover:text-foreground" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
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

  :deep(.monaco-editor .suggest-widget .monaco-list .monaco-list-row:hover:not(.focused)) {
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

  :deep(.monaco-editor .suggest-widget .monaco-icon-label .monaco-icon-label-container .monaco-icon-name-container) {
    color: hsl(var(--foreground)) !important;
  }

  :deep(.monaco-editor .suggest-widget .monaco-icon-label .monaco-icon-label-container .monaco-icon-description-container) {
    color: hsl(var(--muted-foreground)) !important;
  }

  :deep(.monaco-editor .suggest-widget .monaco-list .monaco-list-row .suggest-icon) {
    padding: 2px 4px !important;
    border-radius: 4px !important;
    margin-right: 6px !important;
  }

  :deep(.monaco-editor .suggest-widget .monaco-list .monaco-list-row .suggest-icon::before) {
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

  :deep(.monaco-editor .suggest-widget .monaco-list .monaco-list-row.focused .highlight) {
    background-color: hsl(var(--primary) / 0.4) !important;
  }

  :deep(.monaco-editor .suggest-widget .monaco-scrollable-element) {
    scrollbar-width: thin;
    scrollbar-color: hsl(var(--border)) transparent;
  }

  :deep(.monaco-editor .suggest-widget .monaco-scrollable-element::-webkit-scrollbar) {
    width: 6px;
  }

  :deep(.monaco-editor .suggest-widget .monaco-scrollable-element::-webkit-scrollbar-track) {
    background: transparent;
  }

  :deep(.monaco-editor .suggest-widget .monaco-scrollable-element::-webkit-scrollbar-thumb) {
    background-color: hsl(var(--border));
    border-radius: 3px;
  }
</style>
