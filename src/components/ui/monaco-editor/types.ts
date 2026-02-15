import type { editor } from 'monaco-editor';

export type SupportedLanguage = 'javascript' | 'json' | 'sql' | 'mustache' | 'plaintext';

export type EditorThemeName = 'light' | 'dark' | 'custom';

export const FONT_SIZE_MIN = 10;
export const FONT_SIZE_MAX = 24;
export const FONT_SIZE_DEFAULT = 14;
export const FONT_SIZE_STEP = 2;

export const LANGUAGE_OPTIONS: { label: string; value: SupportedLanguage }[] = [
  { label: 'JavaScript', value: 'javascript' },
  { label: 'JSON', value: 'json' },
  { label: 'SQL', value: 'sql' },
  { label: 'Mustache', value: 'mustache' },
  { label: 'Plain Text', value: 'plaintext' }
];

export interface MonacoEditorProps {
  modelValue: string;
  language?: SupportedLanguage;
  fieldKey?: string;
  nodeType?: string;
  readOnly?: boolean;
  theme?: EditorThemeName;
  minHeight?: string;
  maxHeight?: string;
  class?: string;
  placeholder?: string;
  showToolbar?: boolean;
}

export interface MonacoEditorExpose {
  focus(): void;
  getValue(): string;
  setValue(value: string): void;
  format(): Promise<void>;
  resizeEditor(): void;
  getEditor(): editor.IStandaloneCodeEditor | null;
  getMonaco(): typeof import('monaco-editor') | null;
  undo(): void;
  redo(): void;
  canUndo(): boolean;
  canRedo(): boolean;
  setFontSize(size: number): void;
  getFontSize(): number;
  setLanguage(language: SupportedLanguage): void;
  setTheme(theme: EditorThemeName): void;
}

export interface EditorState {
  isLoading: boolean;
  loadError: string | null;
}

export interface ToolbarProps {
  language: SupportedLanguage;
  theme: EditorThemeName;
  readOnly?: boolean;
  canUndo?: boolean;
  canRedo?: boolean;
  isMaximized?: boolean;
  isFormatting?: boolean;
  fontSize?: number;
}

export interface ToolbarEmits {
  (e: 'format'): void;
  (e: 'toggle-maximize'): void;
  (e: 'save'): void;
  (e: 'undo'): void;
  (e: 'redo'): void;
  (e: 'language-change', language: SupportedLanguage): void;
  (e: 'theme-change', theme: EditorThemeName): void;
  (e: 'font-size-change', size: number): void;
}
