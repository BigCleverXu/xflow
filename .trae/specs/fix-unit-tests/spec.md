# 跑通所有单元测试 Spec

## Why
项目的单元测试（vitest）运行失败，主要原因是 `ConditionExecutor.test.ts` 等测试文件中的 mock 不完整，缺少 `logStore.execution` 方法。

## What Changes
- 修复 `src/nodes/test/ConditionExecutor.test.ts` 中的 mock 定义，添加 `execution` 方法
- 修复其他测试文件中类似的 mock 不完整问题
- 确保所有现有单元测试能够通过

## Impact
- Affected specs: 所有现有功能测试
- Affected code: `src/nodes/test/*.test.ts`

## ADDED Requirements
### Requirement: 单元测试完整 Mock
测试文件应该完整 mock 所有依赖的 store 方法。

#### Scenario: 运行测试
- **WHEN** 运行 `pnpm test run`
- **THEN** 所有测试应该通过

## MODIFIED Requirements
### Requirement: 现有测试修复
修复失败的测试用例，使其能够正常运行。

## REMOVED Requirements
### Requirement: 无
