import type { editor } from 'monaco-editor'
import type { EditorThemeName } from '@/types/editor'

export { type EditorThemeName }

export interface EditorThemeConfig {
  base: 'vs' | 'vs-dark' | 'hc-black'
  inherit: boolean
  rules: editor.ITokenThemeRule[]
  colors: Record<string, string>
}

const definedThemes = new Set<EditorThemeName>()

export const lightTheme: EditorThemeConfig = {
  base: 'vs',
  inherit: true,
  rules: [
    { token: 'comment', foreground: '6a737d', fontStyle: 'italic' },
    { token: 'keyword', foreground: 'd73a49' },
    { token: 'string', foreground: '032f62' },
    { token: 'number', foreground: '005cc5' },
    { token: 'regexp', foreground: '032f62' },
    { token: 'type', foreground: '6f42c1' },
    { token: 'class', foreground: '6f42c1' },
    { token: 'function', foreground: '005cc5' },
    { token: 'variable', foreground: 'e36209' },
    { token: 'variable.predefined', foreground: '005cc5' },
    { token: 'constant', foreground: '005cc5' },
    { token: 'tag', foreground: '22863a' },
    { token: 'attribute.name', foreground: '6f42c1' },
    { token: 'attribute.value', foreground: '032f62' },
  ],
  colors: {
    'editor.background': '#ffffff',
    'editor.foreground': '#24292e',
    'editor.lineHighlightBackground': '#f6f8fa',
    'editor.selectionBackground': '#c8e1ff',
    'editor.inactiveSelectionBackground': '#e8f0fe',
    'editorCursor.foreground': '#24292e',
    'editorLineNumber.foreground': '#959da5',
    'editorLineNumber.activeForeground': '#24292e',
    'editorIndentGuide.background': '#edeff2',
    'editorIndentGuide.activeBackground': '#d1d5da',
    'editor.selectionHighlightBackground': '#fffbdd',
    'editorWhitespace.foreground': '#d1d5da',
    'editorBracketMatch.background': '#c8e1ff',
    'editorBracketMatch.border': '#2188ff',
  },
}

export const darkTheme: EditorThemeConfig = {
  base: 'vs-dark',
  inherit: true,
  rules: [
    { token: 'comment', foreground: '8b949e', fontStyle: 'italic' },
    { token: 'keyword', foreground: 'ff7b72' },
    { token: 'string', foreground: 'a5d6ff' },
    { token: 'number', foreground: '79c0ff' },
    { token: 'regexp', foreground: 'a5d6ff' },
    { token: 'type', foreground: 'd2a8ff' },
    { token: 'class', foreground: 'd2a8ff' },
    { token: 'function', foreground: '79c0ff' },
    { token: 'variable', foreground: 'ffa657' },
    { token: 'variable.predefined', foreground: '79c0ff' },
    { token: 'constant', foreground: '79c0ff' },
    { token: 'tag', foreground: '7ee787' },
    { token: 'attribute.name', foreground: 'd2a8ff' },
    { token: 'attribute.value', foreground: 'a5d6ff' },
  ],
  colors: {
    'editor.background': '#0d1117',
    'editor.foreground': '#c9d1d9',
    'editor.lineHighlightBackground': '#161b22',
    'editor.selectionBackground': '#264f78',
    'editor.inactiveSelectionBackground': '#1f3a5f',
    'editorCursor.foreground': '#c9d1d9',
    'editorLineNumber.foreground': '#484f58',
    'editorLineNumber.activeForeground': '#c9d1d9',
    'editorIndentGuide.background': '#21262d',
    'editorIndentGuide.activeBackground': '#30363d',
    'editor.selectionHighlightBackground': '#3b4252',
    'editorWhitespace.foreground': '#30363d',
    'editorBracketMatch.background': '#264f78',
    'editorBracketMatch.border': '#58a6ff',
  },
}

export const customTheme: EditorThemeConfig = {
  base: 'vs',
  inherit: true,
  rules: [
    { token: 'comment', foreground: '8c8c8c', fontStyle: 'italic' },
    { token: 'keyword', foreground: '1890ff' },
    { token: 'string', foreground: '52c41a' },
    { token: 'number', foreground: 'fa8c16' },
    { token: 'regexp', foreground: '52c41a' },
    { token: 'type', foreground: '722ed1' },
    { token: 'class', foreground: '722ed1' },
    { token: 'function', foreground: '1890ff' },
    { token: 'variable', foreground: 'fa541c' },
    { token: 'variable.predefined', foreground: '1890ff' },
    { token: 'constant', foreground: 'fa8c16' },
    { token: 'tag', foreground: '52c41a' },
    { token: 'attribute.name', foreground: '722ed1' },
    { token: 'attribute.value', foreground: '52c41a' },
  ],
  colors: {
    'editor.background': '#fafafa',
    'editor.foreground': '#262626',
    'editor.lineHighlightBackground': '#f5f5f5',
    'editor.selectionBackground': '#bae7ff',
    'editor.inactiveSelectionBackground': '#e6f7ff',
    'editorCursor.foreground': '#1890ff',
    'editorLineNumber.foreground': '#bfbfbf',
    'editorLineNumber.activeForeground': '#262626',
    'editorIndentGuide.background': '#e8e8e8',
    'editorIndentGuide.activeBackground': '#d9d9d9',
    'editor.selectionHighlightBackground': '#fffbe6',
    'editorWhitespace.foreground': '#d9d9d9',
    'editorBracketMatch.background': '#bae7ff',
    'editorBracketMatch.border': '#1890ff',
  },
}

export const themeMap: Record<EditorThemeName, EditorThemeConfig> = {
  light: lightTheme,
  dark: darkTheme,
  custom: customTheme,
}

export function isThemeDefined(name: EditorThemeName): boolean {
  return definedThemes.has(name)
}

export function defineTheme(
  monaco: typeof import('monaco-editor'),
  name: EditorThemeName,
  config?: EditorThemeConfig,
): void {
  if (definedThemes.has(name)) {
    return
  }

  const themeConfig = config || themeMap[name]
  monaco.editor.defineTheme(name, {
    base: themeConfig.base,
    inherit: themeConfig.inherit,
    rules: themeConfig.rules,
    colors: themeConfig.colors,
  })

  definedThemes.add(name)
}

export function defineAllThemes(monaco: typeof import('monaco-editor')): void {
  ;(Object.keys(themeMap) as EditorThemeName[]).forEach((name) => {
    defineTheme(monaco, name)
  })
}
