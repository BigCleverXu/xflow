# 修复框选功能无框线问题 Spec

## Why
当前 LogicFlow 的 SelectionSelect 插件已正确注册，但框选时没有显示选区框线，原因是缺少扩展插件的样式文件导入。

## What Changes
- 导入 `@logicflow/extension/lib/style/index.css` 样式文件

## Impact
- Affected code: `src/components/FlowEditor.vue`

## ADDED Requirements
### Requirement: 框选样式显示
系统 SHALL 正确显示框选区域的边框线。

#### Scenario: 框选时显示选区框线
- **WHEN** 用户开启框选模式并拖拽选择区域
- **THEN** 应显示可见的选区框线

## MODIFIED Requirements
无

## REMOVED Requirements
无
