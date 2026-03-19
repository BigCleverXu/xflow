export { default as MonacoEditor } from './MonacoEditor.vue'
export { default as EditorToolbar } from './EditorToolbar.vue'
export { default as JsonEditorWithRef } from './JsonEditorWithRef.vue'
export * from './types'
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
  mergeEditorOptions,
} from './editor-config'
export {
  languageCompletionConfigs,
  CompletionItemKind,
  InsertTextRule,
  createCompletionProvider,
  registerCompletionProvider,
  registerAllCompletionProviders,
  getBestPractices,
  getContextKeywords,
} from './completions'
