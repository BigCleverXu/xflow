# 修复 Vue Prop 默认值警告 Spec

## Why
当前项目运行 `pnpm lint` 时有 17 个 `vue/require-default-prop` 警告，这些警告来自 UI 组件库（shadcn-vue），表示可选的 prop 缺少默认值。修复这些警告可以使代码更加规范，避免潜在的运行时问题。

## What Changes
- 为 `FlowEditor.vue` 的 `instanceId` prop 添加默认值
- 为 `Badge.vue` 的 `class` prop 添加默认值
- 为 `Button.vue` 的 `variant`、`size`、`class` prop 添加默认值
- 为 `DatePicker.vue` 的 `modelValue`、`defaultValue`、`class` prop 添加默认值
- 为 `Form.vue` 的 `schema`、`initialValues` prop 添加默认值
- 为 `MonacoEditor.vue` 的 `fieldKey`、`nodeType`、`class` prop 添加默认值
- 为 `PopoverContent.vue` 的 `class` prop 添加默认值
- 为 `SelectContent.vue` 的 `class` prop 添加默认值
- 为 `SheetContent.vue` 的 `class` prop 添加默认值
- 为 `TooltipContent.vue` 的 `class` prop 添加默认值

## Impact
- Affected code: 
  - `src/components/FlowEditor.vue`
  - `src/components/ui/badge/Badge.vue`
  - `src/components/ui/button/Button.vue`
  - `src/components/ui/date-picker/DatePicker.vue`
  - `src/components/ui/form/Form.vue`
  - `src/components/ui/monaco-editor/MonacoEditor.vue`
  - `src/components/ui/popover/PopoverContent.vue`
  - `src/components/ui/select/SelectContent.vue`
  - `src/components/ui/sheet/SheetContent.vue`
  - `src/components/ui/tooltip/TooltipContent.vue`

## ADDED Requirements
### Requirement: Vue Props Default Values
所有可选的 Vue prop 必须提供默认值，以确保组件在没有传入对应 prop 时能够正常工作。

#### Scenario: 组件使用默认值
- **WHEN** 组件被使用时未传入可选 prop
- **THEN** 组件应使用定义的默认值正常渲染
