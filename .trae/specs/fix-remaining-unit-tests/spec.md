# 修复剩余前端单元测试 Spec

## Why
虽然之前执行了 `fix-all-unit-tests` 任务并标记为完成，但仍有 13 个测试失败。问题根源是 Vue 组件中使用了 `<script setup>` 语法，`handleSelect` 和 `handlePageChange` 等方法没有在 `expose()` 中暴露，导致测试通过 `wrapper.vm.handleSelect` 无法访问。

## What Changes
- 修复 `tests/components/VariableItemWithSource.test.ts` - 修复 `handleSelect` 方法访问问题
- 修复 `tests/views/ExecutionList.test.ts` - 修复 `handlePageChange` 方法访问问题
- 验证所有 548 个前端单元测试全部通过

## Impact
- Affected specs: 前端单元测试
- Affected code:
  - `tests/components/VariableItemWithSource.test.ts`
  - `tests/views/ExecutionList.test.ts`

## ADDED Requirements
### Requirement: Vue 组件方法测试
使用 `<script setup>` 的 Vue 组件，测试需要正确访问组件方法。

#### Scenario: 访问组件暴露的方法
- **WHEN** 测试需要访问组件上通过 `defineExpose()` 暴露的方法
- **THEN** 测试 SHALL 通过 `wrapper.vm` 正确访问这些方法

#### Scenario: 访问组件未暴露的方法
- **WHEN** 测试尝试访问组件上未通过 `defineExpose()` 暴露的方法
- **THEN** 测试 SHALL 使用正确的访问方式（如通过事件触发、props 等）
