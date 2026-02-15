<script setup lang="ts">
  import type { editor, Uri } from 'monaco-editor'
  import { ref, shallowRef, watch, onMounted, onBeforeUnmount, nextTick, computed } from 'vue'
  import loader from '@monaco-editor/loader'
  import { cn } from '@/lib/utils'
  import type { SupportedLanguage, EditorThemeName } from './types'
  import { getEditorOptions } from './editor-config'
  import { registerAllLanguages, getLanguageFromField } from './languages'
  import { defineAllThemes } from './themes'

  interface MonacoEditorProps {
    modelValue: string
    language?: SupportedLanguage
    fieldKey?: string
    nodeType?: string
    readOnly?: boolean
    theme?: EditorThemeName
    minHeight?: string
    maxHeight?: string
    class?: string
    placeholder?: string
  }

  const props = withDefaults(defineProps<MonacoEditorProps>(), {
    language: 'plaintext',
    readOnly: false,
    theme: 'custom',
    minHeight: '150px',
    maxHeight: '400px',
    placeholder: ''
  })

  const emit = defineEmits<{
    (e: 'update:modelValue', value: string): void
    (e: 'change', value: string): void
    (e: 'validate', errors: editor.IMarker[]): void
    (e: 'ready'): void
  }>()

  const editorContainer = ref<HTMLDivElement | null>(null)
  const editorInstance = shallowRef<editor.IStandaloneCodeEditor | null>(null)
  const monacoInstance = shallowRef<typeof import('monaco-editor') | null>(null)
  const modelInstance = shallowRef<editor.ITextModel | null>(null)
  const isLoading = ref(true)
  const loadError = ref<string | null>(null)
  const isInitializing = ref(false)
  const isDisposed = ref(false)

  const resolvedLanguage = computed(() => {
    if (props.language && props.language !== 'plaintext') {
      return props.language
    }
    if (props.fieldKey) {
      return getLanguageFromField(props.fieldKey, props.nodeType)
    }
    return props.language
  })

  const containerStyle = computed(() => ({
    minHeight: props.minHeight,
    maxHeight: props.maxHeight,
    height: props.minHeight
  }))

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
        theme: props.theme,
        readOnly: props.readOnly
      }

      const editor = monaco.editor.create(editorContainer.value, options)
      editorInstance.value = editor

      editor.setModel(model)

      editor.onDidChangeModelContent(() => {
        const value = editor.getValue()
        emit('update:modelValue', value)
        emit('change', value)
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

  const updateValue = (value: string) => {
    if (!editorInstance.value || !modelInstance.value) return

    const currentValue = modelInstance.value.getValue()
    if (currentValue !== value) {
      modelInstance.value.setValue(value || '')
    }
  }

  const updateLanguage = (language: SupportedLanguage) => {
    if (!monacoInstance.value || !modelInstance.value) return

    monacoInstance.value.editor.setModelLanguage(modelInstance.value, language)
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
    () => {
      updateLanguage(resolvedLanguage.value)
    }
  )

  watch(resolvedLanguage, newLang => {
    updateLanguage(newLang)
  })

  watch(
    () => props.theme,
    newTheme => {
      updateTheme(newTheme)
    }
  )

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
      await editorInstance.value.getAction('editor.action.formatDocument')?.run()
    }
  }

  defineExpose({
    focus,
    getValue,
    setValue,
    format,
    resizeEditor,
    getEditor: () => editorInstance.value,
    getMonaco: () => monacoInstance.value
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
  <div class="monaco-editor-wrapper relative rounded-md border border-input overflow-hidden">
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

    <div v-if="!isLoading && !loadError && !modelValue && placeholder" class="absolute top-2 left-12 pointer-events-none text-muted-foreground text-sm">
      {{ placeholder }}
    </div>
  </div>
</template>

<style scoped>
  .monaco-editor-wrapper {
    background-color: var(--background);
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
</style>
