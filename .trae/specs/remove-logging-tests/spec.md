# 删除前端日志相关单元测试 Spec

## Why
在移除前端日志功能时，遗漏了删除相关的单元测试文件。这些测试文件测试已删除的功能模块，包括日志Store写入功能、日志存储适配器和日志过滤工具，现在已无意义且会导致测试失败。

## What Changes
- 删除 `tests/logStore.test.ts` - 日志Store测试文件
- 删除 `tests/logStorage.test.ts` - 日志存储适配器测试文件
- 删除 `tests/utils/logFilterUtils.test.ts` - 日志过滤工具测试文件

## Impact
- Affected specs: 测试套件
- Affected code:
  - `tests/logStore.test.ts`
  - `tests/logStorage.test.ts`
  - `tests/utils/logFilterUtils.test.ts`

## ADDED Requirements

### Requirement: 删除已移除功能的测试文件
测试文件 SHALL 与被测试的源代码保持同步，已删除功能的测试文件 SHALL 一并删除。

#### Scenario: 删除日志Store测试
- **WHEN** 日志Store的写入功能已移除
- **THEN** `tests/logStore.test.ts` 文件应被删除

#### Scenario: 删除日志存储适配器测试
- **WHEN** 日志存储适配器已删除
- **THEN** `tests/logStorage.test.ts` 文件应被删除

#### Scenario: 删除日志过滤工具测试
- **WHEN** 日志过滤工具已删除
- **THEN** `tests/utils/logFilterUtils.test.ts` 文件应被删除
