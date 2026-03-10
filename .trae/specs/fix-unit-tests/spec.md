# 跑通所有单元测试规范

## Why
项目中存在失败的单元测试，需要修复这些测试以确保代码质量和功能正确性。单元测试是代码质量的重要保障，所有测试必须通过才能保证系统的稳定性。

## What Changes
- 识别所有失败的单元测试
- 分析测试失败的原因
- 修复测试代码或被测试代码中的问题
- 确保所有测试通过

## Impact
- Affected specs: 测试覆盖率、代码质量
- Affected code: 
  - 前端: `tests/` 目录下的测试文件
  - 后端: `backend/src/**/*.spec.ts` 测试文件

## ADDED Requirements

### Requirement: 前端单元测试通过
系统 SHALL 确保所有前端单元测试通过。

#### Scenario: 运行前端测试
- **WHEN** 执行 `pnpm run test` 命令
- **THEN** 所有测试应通过，无失败用例

### Requirement: 后端单元测试通过
系统 SHALL 确保所有后端单元测试通过。

#### Scenario: 运行后端测试
- **WHEN** 执行后端测试命令
- **THEN** 所有测试应通过，无失败用例

### Requirement: 测试类型正确
系统 SHALL 确保测试中的类型断言正确。

#### Scenario: 类型断言
- **WHEN** 测试中进行类型比较
- **THEN** 期望类型应与实际类型匹配

## MODIFIED Requirements
无

## REMOVED Requirements
无
