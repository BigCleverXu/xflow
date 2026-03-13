# 确保测试覆盖率达标 Spec

## Why
项目规则要求测试覆盖率达到总体80%以上，关键功能100%，但当前前端和后端的测试配置均未设置覆盖率阈值，且可能存在未通过的测试用例。需要确保所有单元测试通过，并配置覆盖率检查机制。

## What Changes
- 配置前端 Vitest 覆盖率阈值（总体80%，关键功能100%）
- 配置后端 Jest 覆盖率阈值（总体80%，关键功能100%）
- 运行并修复所有失败的测试用例
- 为覆盖率不足的模块补充测试用例

## Impact
- Affected specs: 测试配置、测试覆盖率
- Affected code: 
  - `vitest.config.ts` - 前端测试配置
  - `backend/jest.config.js` - 后端测试配置
  - 各测试文件 - 可能需要修复或补充

## ADDED Requirements

### Requirement: 前端测试覆盖率配置
系统 SHALL 在 Vitest 配置中设置覆盖率阈值：
- 全局覆盖率阈值：80%
- 关键功能覆盖率阈值：100%

#### Scenario: 前端测试覆盖率检查
- **WHEN** 运行 `pnpm run test` 命令
- **THEN** 系统应报告覆盖率并在未达标时失败

### Requirement: 后端测试覆盖率配置
系统 SHALL 在 Jest 配置中设置覆盖率阈值：
- 全局覆盖率阈值：80%
- 关键功能覆盖率阈值：100%

#### Scenario: 后端测试覆盖率检查
- **WHEN** 运行 `pnpm run test:cov` 命令
- **THEN** 系统应报告覆盖率并在未达标时失败

### Requirement: 所有测试用例通过
系统 SHALL 确保所有现有测试用例通过执行。

#### Scenario: 前端测试通过
- **WHEN** 运行前端测试
- **THEN** 所有测试用例应通过，无失败用例

#### Scenario: 后端测试通过
- **WHEN** 运行后端测试
- **THEN** 所有测试用例应通过，无失败用例
