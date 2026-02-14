<script setup lang="ts">
import type { editor, Uri } from 'monaco-editor'
import { ref, shallowRef, watch, onMounted, onBeforeUnmount, nextTick, computed } from 'vue'
import loader from '@monaco-editor/loader'
import { cn } from '@/lib/utils'
import { defineAllThemes } from './themes'
import { 
  type SupportedLanguage, 
  registerAllLanguages, 
  getLanguageFromField, 
  setEditorOptions 
} from './languages'

interface MonacoEditorProps {
  modelValue: string
  language?: SupportedLanguage
  fieldKey?: string
  nodeType?: string
  readOnly?: boolean
  theme?: 'light' | 'dark' | 'custom'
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
const isLoading = ref(true)
const loadError = ref<string | null>(null)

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

const initializeEditor = async () => {
  if (!editorContainer.value) return

  try {
    isLoading.value = true
    loadError.value = null

    const monaco = await loader.init()
    monacoInstance.value = monaco

    defineAllThemes(monaco)
    registerAllLanguages(monaco)

    const options: editor.IStandaloneEditorConstructionOptions = {
      ...setEditorOptions(resolvedLanguage.value),
      value: props.modelValue || '',
      language: resolvedLanguage.value,
      theme: props.theme,
      readOnly: props.readOnly
    }

    const editor = monaco.editor.create(editorContainer.value, options)
    editorInstance.value = editor

    editor.onDidChangeModelContent(() => {
      const value = editor.getValue()
      emit('update:modelValue', value)
      emit('change', value)
    })

    monaco.editor.onDidChangeMarkers((uris: Uri[]) => {
      const model = editor.getModel()
      if (model && uris.some((uri: Uri) => uri.toString() === model.uri.toString())) {
        const markers = monaco.editor.getModelMarkers({ resource: model.uri })
        emit('validate', markers)
      }
    })

    isLoading.value = false
    emit('ready')
  } catch (error) {
    isLoading.value = false
    loadError.value = error instanceof Error ? error.message : 'Failed to load editor'
    console.error('Monaco Editor initialization failed:', error)
  }
}

const updateValue = (value: string) => {
  if (editorInstance.value) {
    const currentValue = editorInstance.value.getValue()
    if (currentValue !== value) {
      editorInstance.value.setValue(value || '')
    }
  }
}

const updateLanguage = (language: SupportedLanguage) => {
  if (editorInstance.value && monacoInstance.value) {
    const model = editorInstance.value.getModel()
    if (model) {
      monacoInstance.value.editor.setModelLanguage(model, language)
    }
  }
}

const updateTheme = (theme: 'light' | 'dark' | 'custom') => {
  if (editorInstance.value && monacoInstance.value) {
    monacoInstance.value.editor.setTheme(theme)
  }
}

watch(() => props.modelValue, (newValue) => {
  updateValue(newValue)
})

watch(() => props.language, (newLang) => {
  if (newLang) {
    updateLanguage(newLang)
  }
})

watch(resolvedLanguage, (newLang) => {
  updateLanguage(newLang)
})

watch(() => props.theme, (newTheme) => {
  updateTheme(newTheme)
})

watch(() => props.readOnly, (newReadOnly) => {
  if (editorInstance.value) {
    editorInstance.value.updateOptions({ readOnly: newReadOnly })
  }
})

const resizeEditor = () => {
  if (editorInstance.value) {
    editorInstance.value.layout()
  }
}

const focus = () => {
  editorInstance.value?.focus()
}

const getValue = (): string => {
  return editorInstance.value?.getValue() || ''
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

onMounted(() => {
  nextTick(() => {
    initializeEditor()
  })
  
  if (editorContainer.value) {
    resizeObserver = new ResizeObserver(() => {
      resizeEditor()
    })
    resizeObserver.observe(editorContainer.value)
  }
})

onBeforeUnmount(() => {
  if (resizeObserver) {
    resizeObserver.disconnect()
    resizeObserver = null
  }
  
  if (editorInstance.value) {
    editorInstance.value.dispose()
    editorInstance.value = null
  }
})
</script>

<template>
  <div class="monaco-editor-wrapper relative rounded-md border border-input overflow-hidden">
    <div
      ref="editorContainer"
      :class="cn('monaco-editor-container', props.class)"
      :style="containerStyle"
    ></div>
    
    <div
      v-if="isLoading"
      class="absolute inset-0 flex items-center justify-center bg-background/80 backdrop-blur-sm"
    >
      <div class="flex items-center gap-2 text-muted-foreground">
        <svg class="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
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
      </div>
    </div>

    <div
      v-if="!isLoading && !loadError && !modelValue && placeholder"
      class="absolute top-2 left-12 pointer-events-none text-muted-foreground text-sm"
    >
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
