# 测试策略优化与代码重构 Spec

## Why
当前前端覆盖率约39%，主要受 UI 组件影响；后端 workflow.service.ts 包含复杂的 `execute` 和 `executeWithProgress` 方法（各约500行），难以进行单元测试。需要优化测试策略并重构复杂代码以提高可测试性。

## What Changes
- 为 UI 组件添加集成测试或 E2E 测试（使用 Playwright/Cypress）
- 重构 workflow.service.ts 的复杂方法，提取独立函数便于单元测试
- 将 UI 组件（src/components/ui/）排除在覆盖率统计之外

## Impact
- Affected specs: 测试配置、测试覆盖率、代码架构
- Affected code: 
  - `vitest.config.ts` - 前端覆盖率排除配置
  - `backend/jest.config.js` - 后端覆盖率排除配置
  - `backend/src/modules/workflow/workflow.service.ts` - 重构复杂方法
  - 新增测试文件 - UI 组件集成测试/E2E测试

## ADDED Requirements

### Requirement: UI 组件测试策略
系统 SHALL 为 UI 组件提供集成测试或 E2E 测试支持。

#### Scenario: UI 组件集成测试
- **WHEN** 开发人员需要测试 UI 组件
- **THEN** 可以使用 Playwright 或 Cypress 进行组件级别的集成测试

#### Scenario: UI 组件 E2E 测试
- **WHEN** 需要验证完整的用户交互流程
- **THEN** 可以使用 E2E 测试框架进行端到端测试

### Requirement: 覆盖率统计排除 UI 组件
系统 SHALL 在覆盖率统计中排除 UI 组件目录。

#### Scenario: 前端覆盖率排除配置
- **WHEN** 运行前端测试覆盖率检查
- **THEN** `src/components/ui/` 目录下的组件不计入覆盖率统计

### Requirement: workflow.service.ts 复杂方法重构
系统 SHALL 将 workflow.service.ts 中的复杂方法拆分为可测试的独立模块。

#### Scenario: execute 方法重构
- **WHEN** 重构 `execute` 方法
- **THEN** 提取节点执行、依赖检查、日志记录等逻辑为独立函数

#### Scenario: executeWithProgress 方法重构
- **WHEN** 重构 `executeWithProgress` 方法
- **THEN** 复用 execute 方法的提取函数，避免代码重复

### Requirement: 重构后的单元测试
系统 SHALL 为重构后的独立函数提供单元测试。

#### Scenario: 独立函数测试覆盖
- **WHEN** 重构完成
- **THEN** 所有提取的独立函数应有对应的单元测试

## MODIFIED Requirements

### Requirement: 测试覆盖率计算
修改覆盖率计算方式，排除 UI 组件后重新设定阈值目标。

#### Scenario: 调整后的覆盖率目标
- **WHEN** 运行覆盖率检查
- **THEN** 业务逻辑代码覆盖率应达到 80% 以上
