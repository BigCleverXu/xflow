import type { editor } from 'monaco-editor'

export interface EditorConfig {
  minimap?: editor.IEditorMinimapOptions
  scrollBeyondLastLine?: boolean
  lineNumbers?: editor.LineNumbersType
  glyphMargin?: boolean
  folding?: boolean
  lineDecorationsWidth?: number
  lineNumbersMinChars?: number
  renderLineHighlight?: 'none' | 'line' | 'all'
  scrollbar?: editor.IEditorScrollbarOptions
  overviewRulerLanes?: number
  hideCursorInOverviewRuler?: boolean
  overviewRulerBorder?: boolean
  automaticLayout?: boolean
  tabSize?: number
  wordWrap?: 'off' | 'on' | 'wordWrapColumn' | 'bounded'
  wrappingStrategy?: 'simple' | 'advanced'
  padding?: editor.IEditorPaddingOptions
  formatOnPaste?: boolean
  formatOnType?: boolean
  suggestOnTriggerCharacters?: boolean
  quickSuggestions?: boolean | editor.IQuickSuggestionsOptions
  readOnly?: boolean
  theme?: string
  language?: string
  value?: string
}

export type SupportedLanguage = 'javascript' | 'json' | 'sql' | 'mustache' | 'plaintext'

export const baseEditorOptions: EditorConfig = {
  minimap: { enabled: false },
  scrollBeyondLastLine: false,
  lineNumbers: 'on',
  glyphMargin: false,
  folding: false,
  lineDecorationsWidth: 0,
  lineNumbersMinChars: 3,
  renderLineHighlight: 'line',
  scrollbar: {
    vertical: 'auto',
    horizontal: 'auto',
    verticalScrollbarSize: 10,
    horizontalScrollbarSize: 10
  },
  overviewRulerLanes: 0,
  hideCursorInOverviewRuler: true,
  overviewRulerBorder: false,
  automaticLayout: false,
  tabSize: 2,
  wordWrap: 'on',
  wrappingStrategy: 'advanced',
  padding: { top: 8, bottom: 8 }
}

export const languageSpecificOptions: Record<SupportedLanguage, EditorConfig> = {
  javascript: {
    formatOnPaste: true,
    formatOnType: true,
    suggestOnTriggerCharacters: true,
    quickSuggestions: {
      other: true,
      comments: false,
      strings: false
    }
  },
  json: {
    formatOnPaste: true,
    formatOnType: true,
    suggestOnTriggerCharacters: true,
    quickSuggestions: {
      other: true,
      comments: false,
      strings: false
    }
  },
  sql: {
    formatOnPaste: false,
    formatOnType: false,
    suggestOnTriggerCharacters: false,
    quickSuggestions: false
  },
  mustache: {
    formatOnPaste: false,
    formatOnType: false,
    suggestOnTriggerCharacters: false,
    quickSuggestions: false
  },
  plaintext: {
    formatOnPaste: false,
    formatOnType: false,
    suggestOnTriggerCharacters: false,
    quickSuggestions: false
  }
}

export function getEditorOptions(language: SupportedLanguage): editor.IStandaloneEditorConstructionOptions {
  const languageOptions = languageSpecificOptions[language] || {}
  return {
    ...baseEditorOptions,
    ...languageOptions
  } as editor.IStandaloneEditorConstructionOptions
}

export function mergeEditorOptions(
  defaultOptions: EditorConfig,
  customOptions: Partial<EditorConfig>
): editor.IStandaloneEditorConstructionOptions {
  return {
    ...defaultOptions,
    ...customOptions
  } as editor.IStandaloneEditorConstructionOptions
}
