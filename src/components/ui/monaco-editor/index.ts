export { default as MonacoEditor } from './MonacoEditor.vue'
export { default as EditorToolbar } from './EditorToolbar.vue'
export { default as JsonEditorWithRef } from './JsonEditorWithRef.vue'
export * from '@/types/editor'
export {
  themeMap,
  defineTheme,
  defineAllThemes,
  isThemeDefined,
} from './themes'
export {
  languageMap,
  registerLanguage,
  registerAllLanguages,
  isLanguageRegistered,
  getLanguageFromField,
} from './languages'
export {
  baseEditorOptions,
  languageSpecificOptions,
  getEditorOptions,
} from './editorConfig'
export {
  languageCompletionConfigs,
  registerCompletionProvider,
  registerAllCompletionProviders,
  getBestPractices,
  getContextKeywords,
} from './completions'
