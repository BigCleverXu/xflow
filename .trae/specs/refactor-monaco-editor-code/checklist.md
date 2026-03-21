# Checklist

## 类型统一 - SupportedLanguage

- [x] types.ts 导出完整的 SupportedLanguage 类型
- [x] completions.ts 从 types.ts 导入 SupportedLanguage，不再定义
- [x] editor-config.ts 从 types.ts 导入 SupportedLanguage，不再定义
- [x] languages.ts 从 types.ts 导入 SupportedLanguage，不再定义

## 类型统一 - EditorThemeName

- [x] types.ts 导出 EditorThemeName 类型
- [x] themes.ts 从 types.ts 导入 EditorThemeName，不再定义

## EditorToolbar 简化

- [x] handleFormat 包装函数已移除
- [x] handleUndo 包装函数已移除
- [x] handleRedo 包装函数已移除
- [x] handleToggleMaximize 包装函数已移除
- [x] 模板中直接使用 emit 或内联表达式

## index.ts 导出清理

- [x] CompletionItemKind 导出已移除（内部使用）
- [x] InsertTextRule 导出已移除（内部使用）
- [x] createCompletionProvider 导出已移除（内部使用）
- [x] mergeEditorOptions 导出已移除（内部使用）
- [x] 只保留必要的公共 API 导出

## 代码验证

- [x] pnpm run typecheck 通过
- [x] pnpm run lint 通过
- [x] 所有组件功能正常
