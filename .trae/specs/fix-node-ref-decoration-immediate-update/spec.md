# JSON编辑器节点引用装饰器即时更新修复 Spec

## Why
当前 `JsonEditorWithRef.vue` 组件在通过上游节点选择器选择节点属性后，装饰器不会立即更新。需要关闭编辑器再开启才能看到效果。问题原因是 `handleNodeSelect` 中使用 `monacoEditor.executeEdits()` 直接操作编辑器，绕过了 Vue 的响应式系统，导致 `modelValue` 没有更新，装饰器 watcher 无法触发。

## What Changes
- 修改 `JsonEditorWithRef.vue` 中的 `handleNodeSelect` 方法
- 在 `insertTextAtCursor` 后立即调用 `updateNodeRefDecorations()` 强制刷新装饰器
- 确保选择完节点属性后立即显示装饰效果

## Impact
- Affected specs: add-node-ref-decoration
- Affected code:
  - 修改: `src/components/ui/monaco-editor/JsonEditorWithRef.vue`

## MODIFIED Requirements

### Requirement: handleNodeSelect 方法
选择节点后应立即更新装饰器显示。

#### Scenario: 选择节点后即时更新装饰器
- **WHEN** 用户通过上游节点选择器选择了一个节点属性
- **THEN** 系统应立即在编辑器中显示对应的装饰效果
- **AND** 不需要关闭编辑器或进行其他操作

#### Scenario: 插入文本后同步状态
- **WHEN** `insertTextAtCursor` 执行文本插入后
- **THEN** 应触发 `updateNodeRefDecorations` 更新装饰器
- **AND** 装饰器应基于编辑器当前内容进行匹配

## REMOVED Requirements
无
