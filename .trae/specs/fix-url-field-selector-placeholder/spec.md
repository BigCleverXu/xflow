# UrlFieldSelector 占位符和默认值修复 Spec

## Why
当前 UrlFieldSelector 组件存在两个交互问题：
1. 用户输入文本后又全部删除时，占位符文本未能重新显示
2. 系统应显示预设的默认URL，但该默认URL未能正常展示

## What Changes
- 修复 contenteditable div 的 placeholder 显示逻辑
- 确保 modelValue 的初始值能正确渲染到编辑器中
- 修复 editorRef 为 null 导致初始化失败的问题

## Impact
- Affected specs: UrlFieldSelector 组件
- Affected code: `src/components/http-params/UrlFieldSelector.vue`

## MODIFIED Requirements

### Requirement: 占位符显示逻辑
当 contenteditable div 内容为空（包括删除所有内容后）时，占位符文本应正常显示。

#### Scenario: 删除所有内容后显示占位符
- **WHEN** 用户在编辑器中输入文本后，又将内容全部删除
- **THEN** 占位符文本 "输入URL或选择上游节点属性..." 正确显示

### Requirement: 默认URL显示
当 props.modelValue 有初始值时，应正确渲染到编辑器中显示。

#### Scenario: 初始值显示
- **WHEN** 组件接收非空的 modelValue（如默认URL）
- **THEN** 该值正确显示在编辑器中

### Requirement: editorRef 为 null 问题
watch 在 immediate 时执行，此时 editorRef 可能尚未挂载。

#### Scenario: editorRef 延迟初始化
- **WHEN** watch 的 immediate 回调执行时
- **THEN** 使用 nextTick 确保 editorRef 已挂载后再初始化内容
