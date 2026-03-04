# 全局校验修复规范

## Why
多个组件使用了 `FormMessage` 组件显示验证错误，但 `FormMessage` 依赖 `FormField` 上下文注入。当这些组件被独立使用时（不在 FormField 内部），会导致运行时错误：
- `Injection Symbol(FormFieldContext) not found`
- `Cannot read properties of null (reading 'emitsOptions')`

## What Changes
- 将所有独立使用的 `FormMessage` 组件替换为简单的 `<p>` 元素
- 保持相同的错误提示样式（红色文本）

## Impact
- Affected code:
  - `src/components/InputVariableItem.vue`
  - `src/components/OutputPropertyItem.vue`
  - `src/components/AuthParamsEditor.vue`
  - `src/components/HeadersEditor.vue`

## ADDED Requirements

### Requirement: 独立错误提示组件
组件 SHALL 在不依赖 FormField 上下文的情况下显示验证错误。

#### Scenario: 显示重复校验错误
- **WHEN** 用户输入重复的变量名/键名
- **THEN** 系统应在输入框下方显示红色错误提示文本

#### Scenario: 显示格式校验错误
- **WHEN** 用户输入不符合格式的名称
- **THEN** 系统应显示对应的格式错误提示

## MODIFIED Requirements

### Requirement: 错误提示显示方式
错误提示 SHALL 使用简单的 `<p>` 元素而非 `FormMessage` 组件，避免依赖注入问题。
