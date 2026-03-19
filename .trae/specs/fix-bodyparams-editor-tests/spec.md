# 修复 BodyParamsEditor 测试 Spec

## Why
前端单元测试中有 17 个 `BodyParamsEditor.test.ts` 测试失败，主要原因是：
1. 测试期望渲染特定 UI 元素，但实际组件渲染的是 JSON 编辑器而非传统的参数表格
2. 测试 mock 的数据与组件实际使用的 props 结构不匹配
3. 组件已重构为使用 JSON 编辑器模式，但测试仍期望旧的表格模式

## What Changes
- 修复 `BodyParamsEditor.test.ts` 测试以匹配组件的实际实现
- 更新测试期望以匹配 JSON 编辑器模式的实际行为
- 或者移除无法与当前实现一致的测试

## Impact
- Affected specs: 前端单元测试
- Affected code:
  - `tests/components/BodyParamsEditor.test.ts`

## MODIFIED Requirements
### Requirement: BodyParamsEditor 组件测试
测试 SHALL 反映组件的实际实现行为：
1. 当组件使用 JSON 编辑器模式时，测试应验证 JSON 编辑器的渲染
2. 当组件有参数时，如果使用键值对模式，测试应验证表格的渲染
3. 测试应使用正确的 mock 数据结构匹配组件期望的 props

### Requirement: 测试数据匹配
- **WHEN** mock `modelValue` prop
- **THEN** 数据结构应匹配 `BodyParams` 类型定义

## REMOVED Requirements
### Requirement: 过时的 UI 期望测试
**Reason**: 组件已重构，某些测试期望的 UI 元素不再存在
**Migration**: 移除或更新这些测试以匹配新的实现
