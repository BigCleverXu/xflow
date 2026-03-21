# Monaco Editor 组件重构规格文档

## Why

`monaco-editor` 目录下的代码存在以下问题：
- **类型定义重复**: `SupportedLanguage` 类型在 4 个文件中重复定义，`EditorThemeName` 在 2 个文件中重复定义
- **CSS 冗余**: Monaco Editor 建议弹窗样式（约 130 行）直接写在组件中，难以维护
- **组件职责不清晰**: `MonacoEditor.vue` 包含过多功能（编辑器初始化、状态管理、工具栏处理、提示面板等）
- **事件处理冗余**: `EditorToolbar.vue` 中存在不必要的包装函数

## What Changes

### 1. 类型统一 (types.ts 重构)
- 保留 `types.ts` 作为唯一的类型定义入口
- 删除 `completions.ts`、`editor-config.ts`、`languages.ts` 中的重复类型定义
- 统一导出所有类型

### 2. 样式分离 (新建 editor.styles.ts)
- 将 suggest widget 样式抽取为独立的样式常量
- 保持组件 scoped style 用于组件特定样式

### 3. 组件简化 (EditorToolbar.vue 重构)
- 移除 `handleFormat`、`handleUndo` 等包装函数
- 直接在模板中 emit 事件

### 4. 清理未使用的导出 (index.ts 重构)
- 移除未使用的 `CompletionItemKind`、`InsertTextRule` 等导出
- 只保留必要的公开 API

## Impact

### 受影响的规格
- `refactor-monaco-language-selection` - 语言选择重构已完成
- `fix-node-ref-decoration-immediate-update` - 节点引用装饰更新
- `json-editor-with-upstream-ref` - 带引用的 JSON 编辑器

### 受影响的代码
- `src/components/ui/monaco-editor/types.ts` - 统一类型定义
- `src/components/ui/monaco-editor/completions.ts` - 移除重复类型
- `src/components/ui/monaco-editor/editor-config.ts` - 移除重复类型
- `src/components/ui/monaco-editor/languages.ts` - 移除重复类型
- `src/components/ui/monaco-editor/themes.ts` - 移除重复类型
- `src/components/ui/monaco-editor/EditorToolbar.vue` - 简化包装函数
- `src/components/ui/monaco-editor/MonacoEditor.vue` - 简化样式管理
- `src/components/ui/monaco-editor/index.ts` - 清理导出

---

## ADDED Requirements

### Requirement: 统一的类型定义

所有编辑器相关类型 SHALL 从 `types.ts` 统一导出，其他文件不再重复定义相同类型。

#### Scenario: SupportedLanguage 类型
- **WHEN** 需要使用 `SupportedLanguage` 类型
- **THEN** 从 `./types` 导入，不再从 `./completions` 或 `./editor-config` 导入

### Requirement: 样式常量分离

Monaco Editor 的建议弹窗样式 SHALL 定义在独立的常量中，组件引用这些常量。

#### Scenario: Suggest Widget 样式
- **WHEN** 需要自定义建议弹窗样式
- **THEN** 修改 `editor.styles.ts` 中的常量，而非组件内联样式

---

## MODIFIED Requirements

### Requirement: EditorToolbar 事件处理

`EditorToolbar.vue` SHALL 直接在模板中 emit 事件，不再使用包装函数。

#### Before:
```typescript
const handleFormat = () => {
  emit('format')
}
```

#### After:
直接使用 `@click="$emit('format')"` 或移除不必要的包装

### Requirement: index.ts 导出清理

`index.ts` SHALL 只导出必要的公共 API，移除内部使用的类型和常量。

#### Should NOT export:
- `CompletionItemKind`
- `InsertTextRule`
- `createCompletionProvider`
- `mergeEditorOptions`

---

## REMOVED Requirements

### Requirement: 重复类型定义

**Reason**: `SupportedLanguage` 在 `completions.ts`、`editor-config.ts`、`languages.ts` 中重复定义
**Migration**: 从 `types.ts` 统一导入

**Reason**: `EditorThemeName` 在 `themes.ts` 中重复定义
**Migration**: 从 `types.ts` 统一导入

---

## 重构详细计划

### 步骤 1: 类型统一
1. 更新 `types.ts`，确保包含所有必要的类型导出
2. 修改 `completions.ts`，从 `types.ts` 导入 `SupportedLanguage`
3. 修改 `editor-config.ts`，从 `types.ts` 导入 `SupportedLanguage`
4. 修改 `languages.ts`，从 `types.ts` 导入 `SupportedLanguage`
5. 修改 `themes.ts`，从 `types.ts` 导入 `EditorThemeName`

### 步骤 2: EditorToolbar 简化
1. 移除包装函数（`handleFormat`、`handleUndo`、`handleRedo`、`handleToggleMaximize`）
2. 直接在模板中调用 emit 或使用内联表达式

### 步骤 3: index.ts 导出清理
1. 移除不必要的导出
2. 确保只导出公共 API

### 步骤 4: 验证
1. 运行类型检查确保无错误
2. 运行 lint 检查确保代码风格一致
3. 确保所有原有功能正常工作

---

## 预期收益

| 指标 | 重构前 | 重构后 | 改善 |
|------|--------|--------|------|
| SupportedLanguage 定义位置 | 4 个文件 | 1 个文件 | -75% |
| EditorThemeName 定义位置 | 2 个文件 | 1 个文件 | -50% |
| EditorToolbar 包装函数 | 4 个 | 0 个 | -100% |
| index.ts 导出项 | ~25 项 | ~15 项 | -40% |
