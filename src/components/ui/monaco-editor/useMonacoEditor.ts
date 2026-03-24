import type { editor, Uri } from 'monaco-editor'
import {
  ref,
  shallowRef,
  watch,
  nextTick,
  computed,
  type Ref,
  type ComputedRef,
} from 'vue'
import loader from '@monaco-editor/loader'
import { useTimeoutFn } from '@vueuse/core'
import type { SupportedLanguage, EditorThemeName } from '@/types/editor'
import {
  getEditorOptions,
  configureJsonSchemaValidation,
  disableJsonSchemaValidation,
  FONT_SIZE_DEFAULT,
  FONT_SIZE_MAX,
  FONT_SIZE_MIN,
} from './editorConfig'
import { registerAllLanguages, getLanguageFromField } from './languages'
import { defineAllThemes } from './themes'
import {
  languageCompletionConfigs,
  getBestPractices,
  registerSchemaCompletionProvider,
} from './completions'
import type { JsonSchema } from '@/types/schema'

export interface UseMonacoEditorOptions {
  modelValue: string
  language?: SupportedLanguage
  fieldKey?: string
  nodeType?: string
  readOnly?: boolean
  schema?: JsonSchema
}

export type UseMonacoEditorEmits = {
  'update:modelValue': (value: string) => void
  change: (value: string) => void
  validate: (errors: editor.IMarker[]) => void
  ready: () => void
  'language-change': (
    language: SupportedLanguage,
    bestPractices: string[],
  ) => void
}

export interface UseMonacoEditorExpose {
  focus: () => void
  getValue: () => string
  setValue: (value: string) => void
  format: () => Promise<void>
  resizeEditor: () => void
  getEditor: () => editor.IStandaloneCodeEditor | null
  getMonaco: () => typeof import('monaco-editor') | null
  undo: () => void
  redo: () => void
  canUndo: () => boolean
  canRedo: () => boolean
  setFontSize: (size: number) => void
  getFontSize: () => number
  setLanguage: (language: SupportedLanguage) => void
}

export interface UseMonacoEditorReturn {
  editorInstance: Ref<editor.IStandaloneCodeEditor | null>
  monacoInstance: Ref<typeof import('monaco-editor') | null>
  modelInstance: Ref<editor.ITextModel | null>
  isLoading: Ref<boolean>
  loadError: Ref<string | null>
  isInitializing: Ref<boolean>
  isDisposed: Ref<boolean>
  isMaximized: Ref<boolean>
  isFormatting: Ref<boolean>
  currentFontSize: Ref<number>
  currentLanguage: Ref<SupportedLanguage>
  currentTheme: Ref<EditorThemeName>
  canUndo: Ref<boolean>
  canRedo: Ref<boolean>
  showHintPanel: Ref<boolean>
  currentBestPractices: Ref<string[]>
  resolvedLanguage: Ref<SupportedLanguage>
  containerStyle: ComputedRef<Record<string, string>>
  initializeEditor: (container: HTMLDivElement | null) => Promise<void>
  retryInit: () => void
  setFontSize: (size: number) => void
  getFontSize: () => number
  setLanguage: (language: SupportedLanguage) => void
  dismissHintPanel: () => void
  format: () => Promise<void>
  undo: () => void
  redo: () => void
  handleResize: () => void
  cleanup: () => void
  getEditor: () => editor.IStandaloneCodeEditor | null
  getMonaco: () => typeof import('monaco-editor') | null
  focus: () => void
  getValue: () => string
  setValue: (value: string) => void
  resizeEditor: () => void
}

export function useMonacoEditor(
  options: UseMonacoEditorOptions,
  emits: UseMonacoEditorEmits,
): UseMonacoEditorReturn {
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
  const currentLanguage = ref<SupportedLanguage>(options.language || 'json')
  const currentTheme = ref<EditorThemeName>('dark')
  const canUndo = ref(false)
  const canRedo = ref(false)
  const showHintPanel = ref(false)
  const currentBestPractices = ref<string[]>([])
  const { start: startHintTimeout, stop: clearHintTimeout } = useTimeoutFn(
    () => {
      showHintPanel.value = false
    },
    5000,
  )

  const editorContainerRef = ref<HTMLDivElement | null>(null)

  const resolvedLanguage = computed(() => {
    if (currentLanguage.value && currentLanguage.value !== 'plaintext') {
      return currentLanguage.value
    }
    if (options.fieldKey) {
      return getLanguageFromField(options.fieldKey, options.nodeType)
    }
    return currentLanguage.value
  })

  const containerStyle = computed(() => {
    if (isMaximized.value) {
      return {
        height: 'calc(100vh - 40px)',
        minHeight: 'calc(100vh - 40px)',
        maxHeight: 'calc(100vh - 40px)',
      }
    }
    return {
      minHeight: '150px',
      maxHeight: '400px',
      height: '150px',
    }
  })

  const createModel = (
    monaco: typeof import('monaco-editor'),
    value: string,
    language: SupportedLanguage,
  ): editor.ITextModel => {
    return monaco.editor.createModel(value || '', language)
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
    if (!monacoInstance.value || !modelInstance.value || !editorInstance.value)
      return

    monacoInstance.value.editor.setModelLanguage(modelInstance.value, language)

    const editorOptions = getEditorOptions(language)
    editorInstance.value.updateOptions(editorOptions)

    if (languageCompletionConfigs[language]?.snippets.length) {
      setTimeout(() => {
        if (editorInstance.value && !isDisposed.value) {
          editorInstance.value.trigger(
            'language-change',
            'editor.action.triggerSuggest',
            {},
          )
        }
      }, 50)
    }
  }

  const updateReadOnly = (readOnly: boolean) => {
    if (!editorInstance.value) return
    editorInstance.value.updateOptions({ readOnly })
  }

  const initializeEditor = async (container: HTMLDivElement | null) => {
    if (!container || isInitializing.value || isDisposed.value) return

    const abortController = new AbortController()
    const timeoutId = setTimeout(() => {
      abortController.abort()
    }, 30000)

    editorContainerRef.value = container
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
      const model = createModel(
        monaco,
        options.modelValue || '',
        resolvedLanguage.value,
      )
      modelInstance.value = model

      const editorOptions: editor.IStandaloneEditorConstructionOptions = {
        ...getEditorOptions(resolvedLanguage.value),
        theme: currentTheme.value,
        readOnly: options.readOnly,
        fontSize: currentFontSize.value,
      }

      const editor = monaco.editor.create(container, editorOptions)
      editorInstance.value = editor

      editor.setModel(model)

      if (options.schema && monacoInstance.value) {
        configureJsonSchemaValidation(monacoInstance.value, options.schema)
        registerSchemaCompletionProvider(monacoInstance.value, options.schema)
      } else if (monacoInstance.value) {
        disableJsonSchemaValidation(monacoInstance.value)
      }

      editor.onDidChangeModelContent(() => {
        const value = editor.getValue()
        emits['update:modelValue'](value)
        emits['change'](value)
        updateUndoRedoState()
      })

      monaco.editor.onDidChangeMarkers((uris: Uri[]) => {
        const currentModel = editor.getModel()
        if (
          currentModel &&
          uris.some(
            (uri: Uri) => uri.toString() === currentModel.uri.toString(),
          )
        ) {
          const markers = monaco.editor.getModelMarkers({
            resource: currentModel.uri,
          })
          emits['validate'](markers)
        }
      })

      isLoading.value = false
      emits['ready']()
    } catch (error) {
      if (isDisposed.value) return

      isLoading.value = false
      if (abortController.signal.aborted) {
        loadError.value = '编辑器加载超时，请重试'
      } else {
        loadError.value =
          error instanceof Error ? error.message : '编辑器加载失败'
      }
      console.error('Monaco Editor initialization failed:', error)
    } finally {
      clearTimeout(timeoutId)
      isInitializing.value = false
    }
  }

  const retryInit = () => {
    loadError.value = null
    isLoading.value = true
    nextTick(() => {
      initializeEditor(editorContainerRef.value)
    })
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
    emits['language-change'](language, bestPractices)

    if (bestPractices.length > 0) {
      showHintPanel.value = true
      clearHintTimeout()
      startHintTimeout()
    }
  }

  const dismissHintPanel = () => {
    showHintPanel.value = false
    clearHintTimeout()
  }

  const format = async () => {
    if (editorInstance.value) {
      isFormatting.value = true
      try {
        await editorInstance.value
          .getAction('editor.action.formatDocument')
          ?.run()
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

  const focus = () => {
    editorInstance.value?.focus()
  }

  const getValue = (): string => {
    return modelInstance.value?.getValue() || ''
  }

  const setValue = (value: string) => {
    updateValue(value)
  }

  const resizeEditor = () => {
    if (editorInstance.value) {
      editorInstance.value.layout()
    }
  }

  let resizeObserver: ResizeObserver | null = null
  let resizeRafId: number | null = null

  const handleResize = () => {
    if (resizeRafId !== null) {
      cancelAnimationFrame(resizeRafId)
    }
    resizeRafId = requestAnimationFrame(() => {
      resizeEditor()
      resizeRafId = null
    })
  }

  const cleanup = () => {
    isDisposed.value = true

    clearHintTimeout()

    if (resizeRafId !== null) {
      cancelAnimationFrame(resizeRafId)
      resizeRafId = null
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
  }

  const getEditor = () => editorInstance.value
  const getMonaco = () => monacoInstance.value

  watch(
    () => options.modelValue,
    (newValue) => {
      updateValue(newValue)
    },
  )

  watch(
    () => options.language,
    (newLang) => {
      if (newLang) {
        currentLanguage.value = newLang
        updateLanguage(resolvedLanguage.value)
      }
    },
  )

  watch(resolvedLanguage, (newLang) => {
    updateLanguage(newLang)
  })

  watch(
    () => options.readOnly,
    (newReadOnly) => {
      if (newReadOnly !== undefined) {
        updateReadOnly(newReadOnly)
      }
    },
  )

  watch(
    () => options.schema,
    (newSchema) => {
      if (!monacoInstance.value) return
      if (newSchema) {
        configureJsonSchemaValidation(monacoInstance.value, newSchema)
        registerSchemaCompletionProvider(monacoInstance.value, newSchema)
      } else {
        disableJsonSchemaValidation(monacoInstance.value)
      }
    },
  )

  return {
    editorInstance,
    monacoInstance,
    modelInstance,
    isLoading,
    loadError,
    isInitializing,
    isDisposed,
    isMaximized,
    isFormatting,
    currentFontSize,
    currentLanguage,
    currentTheme,
    canUndo,
    canRedo,
    showHintPanel,
    currentBestPractices,
    resolvedLanguage,
    containerStyle,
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
  }
}
