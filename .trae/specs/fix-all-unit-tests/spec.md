# 修复前端单元测试 Spec

## Why
前端单元测试有 150 个测试失败，主要原因是测试文件中缺少 Vue 组合式 API 的导入：
1. Store 测试文件缺少 `ref`, `computed`, `reactive` 等导入
2. View 测试文件缺少 `useRoute`, `useRouter` 的 mock 或导入
3. 某些测试文件中 `vi` 是 undefined，说明 `vitest` 导入有问题

## What Changes
- 修复 `tests/stores/loading.test.ts`：添加 `ref` 导入
- 修复 `tests/stores/log.test.ts`：添加 `ref` 导入
- 修复 `tests/views/ExecutionList.test.ts`：添加 `useRoute`, `useRouter` 的 mock
- 修复 `tests/views/WorkflowEditor.test.ts`：添加 `useRoute`, `useRouter` 的 mock
- 修复 `tests/views/WorkflowList.test.ts`：添加 `useRouter` 的 mock
- 检查并修复其他失败的测试文件

## Impact
- Affected specs: 前端单元测试
- Affected code:
  - `tests/stores/*.test.ts`
  - `tests/views/*.test.ts`

## ADDED Requirements
### Requirement: 测试文件必须正确导入依赖
所有测试文件 SHALL 正确导入所需的 Vue 组合式 API 和测试工具。

#### Scenario: Store 测试文件导入
- **WHEN** 测试使用 `ref`, `computed`, `reactive` 等组合式 API
- **THEN** 测试文件 SHALL 从 'vue' 导入这些函数

#### Scenario: View 组件测试 mock
- **WHEN** 测试使用 `useRoute`, `useRouter` 的组件
- **THEN** 测试文件 SHALL 使用 `vi.mock()` 或 `vue-router-mock'` 来 mock 这些函数

#### Scenario: Vitest 导入
- **WHEN** 测试文件使用 `vi` 作为 test utility
- **THEN** 测试文件 SHALL 从 'vitest' 导入 `vi`
