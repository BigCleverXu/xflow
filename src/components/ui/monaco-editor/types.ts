import type { editor } from 'monaco-editor';

export type SupportedLanguage = 'javascript' | 'json' | 'sql' | 'mustache' | 'plaintext';

export type EditorThemeName = 'light' | 'dark' | 'custom';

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
}

export interface MonacoEditorExpose {
  focus(): void;
  getValue(): string;
  setValue(value: string): void;
  format(): Promise<void>;
  resizeEditor(): void;
  getEditor(): editor.IStandaloneCodeEditor | null;
  getMonaco(): typeof import('monaco-editor') | null;
}

export interface EditorState {
  isLoading: boolean;
  loadError: string | null;
}
