# 清理跳过的单元测试 Spec

## Why
单元测试中有 3 个 skipped 测试和 1 个整个被跳过的测试文件，这些测试对应的功能已被删除或从未实现，应该清理以保持测试套件的整洁。

## What Changes
- 删除 `tests/logStore.test.ts` 中 3 个关于 `exportLogs` 的 skipped 测试
- 删除 `tests/logArchive.test.ts` 文件（整个文件被 skip，对应服务不存在）

## Impact
- Affected specs: 无
- Affected code: 
  - `tests/logStore.test.ts`
  - `tests/logArchive.test.ts`

## ADDED Requirements
### Requirement: 测试清理
系统 SHALL 保持测试套件整洁，移除不再需要的测试用例。

#### Scenario: 删除无功能的测试
- **WHEN** 测试对应的功能已被删除或从未实现
- **THEN** 应该删除对应的测试代码

## REMOVED Requirements
### Requirement: exportLogs 方法测试
**Reason**: `exportLogs` 方法在 `useLogStore` 中不存在，功能未实现
**Migration**: 无需迁移，功能从未存在

### Requirement: logArchive 服务测试
**Reason**: `logArchive` 服务不存在，整个测试文件无意义
**Migration**: 无需迁移，服务从未存在
