import type { editor } from 'monaco-editor'

export type SupportedLanguage =
  | 'javascript'
  | 'json'
  | 'sql'
  | 'mustache'
  | 'plaintext'

export type EditorThemeName = 'light' | 'dark' | 'custom'

export interface MonacoEditorProps {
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
  showToolbar?: boolean
  showHints?: boolean
  schema?: import('@/types/schema').JsonSchema
}

export interface MonacoEditorExpose {
  focus(): void
  getValue(): string
  setValue(value: string): void
  format(): Promise<void>
  resizeEditor(): void
  getEditor(): editor.IStandaloneCodeEditor | null
  getMonaco(): typeof import('monaco-editor') | null
  undo(): void
  redo(): void
  canUndo(): boolean
  canRedo(): boolean
  setFontSize(size: number): void
  getFontSize(): number
  setLanguage(language: SupportedLanguage): void
}

export interface EditorState {
  isLoading: boolean
  loadError: string | null
}

export interface ToolbarProps {
  readOnly?: boolean
  canUndo?: boolean
  canRedo?: boolean
  isMaximized?: boolean
  isFormatting?: boolean
  fontSize?: number
}

export interface ToolbarEmits {
  (e: 'format'): void
  (e: 'toggle-maximize'): void
  (e: 'undo'): void
  (e: 'redo'): void
  (e: 'font-size-change', size: number): void
}
