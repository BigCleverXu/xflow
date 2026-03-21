import type { editor } from 'monaco-editor'
import type { JsonSchema } from '@/types/schema'
import type { SupportedLanguage } from '@/types/editor'

export { type SupportedLanguage }

export const FONT_SIZE_MIN = 10
export const FONT_SIZE_MAX = 24
export const FONT_SIZE_DEFAULT = 14
export const FONT_SIZE_STEP = 2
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
  wordBasedSuggestions?:
    | 'off'
    | 'currentDocument'
    | 'matchingDocuments'
    | 'allDocuments'
  parameterHints?: editor.IEditorParameterHintOptions
  suggest?: editor.ISuggestOptions
  readOnly?: boolean
  theme?: string
  language?: string
  value?: string
}

export interface JsonValidationConfig {
  validate: boolean
  allowComments: boolean
  schemas: Array<{
    uri: string
    fileMatch?: string[]
    schema: JsonSchema
  }>
}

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
    horizontalScrollbarSize: 10,
  },
  overviewRulerLanes: 0,
  hideCursorInOverviewRuler: true,
  overviewRulerBorder: false,
  automaticLayout: false,
  tabSize: 2,
  wordWrap: 'on',
  wrappingStrategy: 'advanced',
  padding: { top: 8, bottom: 8 },
}

export const languageSpecificOptions: Record<SupportedLanguage, EditorConfig> =
  {
    javascript: {
      formatOnPaste: true,
      formatOnType: true,
      suggestOnTriggerCharacters: true,
      quickSuggestions: {
        other: true,
        comments: false,
        strings: false,
      },
      wordBasedSuggestions: 'allDocuments',
      parameterHints: { enabled: true },
      suggest: {
        showKeywords: true,
        showSnippets: true,
        showClasses: true,
        showFunctions: true,
        showVariables: true,
        showConstants: true,
        showProperties: true,
        showMethods: true,
        showModules: true,
        showInterfaces: true,
        showColors: false,
        showFiles: false,
        showFolders: false,
      },
    },
    json: {
      formatOnPaste: true,
      formatOnType: true,
      suggestOnTriggerCharacters: true,
      quickSuggestions: {
        other: true,
        comments: false,
        strings: true,
      },
      wordBasedSuggestions: 'allDocuments',
      suggest: {
        showKeywords: true,
        showSnippets: true,
        showProperties: true,
      },
    },
    sql: {
      formatOnPaste: false,
      formatOnType: false,
      suggestOnTriggerCharacters: true,
      quickSuggestions: {
        other: true,
        comments: false,
        strings: false,
      },
      wordBasedSuggestions: 'allDocuments',
      suggest: {
        showKeywords: true,
        showSnippets: true,
      },
    },
    mustache: {
      formatOnPaste: false,
      formatOnType: false,
      suggestOnTriggerCharacters: true,
      quickSuggestions: {
        other: true,
        comments: false,
        strings: false,
      },
      wordBasedSuggestions: 'allDocuments',
      suggest: {
        showKeywords: true,
        showSnippets: true,
      },
    },
    plaintext: {
      formatOnPaste: false,
      formatOnType: false,
      suggestOnTriggerCharacters: false,
      quickSuggestions: false,
      wordBasedSuggestions: 'off',
    },
  }

export function getEditorOptions(
  language: SupportedLanguage,
): editor.IStandaloneEditorConstructionOptions {
  const languageOptions = languageSpecificOptions[language] || {}
  return {
    ...baseEditorOptions,
    ...languageOptions,
  } as editor.IStandaloneEditorConstructionOptions
}

export function mergeEditorOptions(
  defaultOptions: EditorConfig,
  customOptions: Partial<EditorConfig>,
): editor.IStandaloneEditorConstructionOptions {
  return {
    ...defaultOptions,
    ...customOptions,
  } as editor.IStandaloneEditorConstructionOptions
}

export function createJsonValidationOptions(
  schema: JsonSchema,
): JsonValidationConfig {
  return {
    validate: true,
    allowComments: false,
    schemas: [
      {
        uri: 'schema://input',
        fileMatch: ['*'],
        schema,
      },
    ],
  }
}

export function configureJsonSchemaValidation(
  monaco: typeof import('monaco-editor'),
  schema: JsonSchema,
): void {
  const validationOptions = createJsonValidationOptions(schema)
  const jsonLanguage = monaco.languages.json as unknown as {
    jsonDefaults: {
      setDiagnosticsOptions: (options: JsonValidationConfig) => void
    }
  }
  jsonLanguage.jsonDefaults.setDiagnosticsOptions(validationOptions)
}

export function disableJsonSchemaValidation(
  monaco: typeof import('monaco-editor'),
): void {
  const validationOptions: JsonValidationConfig = {
    validate: false,
    allowComments: true,
    schemas: [],
  }
  const jsonLanguage = monaco.languages.json as unknown as {
    jsonDefaults: {
      setDiagnosticsOptions: (options: JsonValidationConfig) => void
    }
  }
  jsonLanguage.jsonDefaults.setDiagnosticsOptions(validationOptions)
}
