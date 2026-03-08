# 工作流版本执行修复 Spec

## Why
当用户复制版本1的工作流创建版本2并点击运行按钮时，系统错误地执行了版本1而不是版本2。这是因为 `/api/workflow-execution` 接口在创建执行记录时未正确验证传入的 `versionNumber` 是否属于指定的 `workflowId`，导致版本识别错误。

## What Changes
- 在 `WorkflowExecutionService.create` 方法中添加版本号验证逻辑，确保传入的 `versionNumber` 属于指定的 `workflowId`
- 在 `WorkflowExecutionService.start` 方法中添加版本状态验证，确保要执行的版本已发布
- 添加详细的错误日志，便于调试版本相关问题
- 为工作流版本选择和执行功能添加全面的单元测试

## Impact
- Affected specs: 工作流执行功能
- Affected code: 
  - `backend/src/modules/workflow-execution/workflow-execution.service.ts`
  - `backend/src/modules/workflow-execution/workflow-execution.service.spec.ts`

## ADDED Requirements

### Requirement: 版本号验证
系统在创建工作流执行记录时，SHALL 验证传入的 `versionNumber` 是否属于指定的 `workflowId`。

#### Scenario: 版本号不属于工作流
- **WHEN** 用户尝试执行工作流时提供了不属于该工作流的版本号
- **THEN** 系统应拒绝创建执行记录并返回错误信息 "版本 X 不属于工作流 Y"

#### Scenario: 版本号不存在
- **WHEN** 用户尝试执行工作流时提供了不存在的版本号
- **THEN** 系统应拒绝创建执行记录并返回错误信息 "工作流 X 不存在版本号 Y"

### Requirement: 版本状态验证
系统在启动工作流执行时，SHALL 验证要执行的版本是否已发布。

#### Scenario: 执行未发布的版本
- **WHEN** 用户尝试执行未发布状态的版本
- **THEN** 系统应拒绝启动执行并返回错误信息 "版本 X 未发布，无法执行"

#### Scenario: 执行已发布的版本
- **WHEN** 用户执行已发布状态的版本
- **THEN** 系统应成功创建并启动执行记录

### Requirement: 单元测试覆盖
系统 SHALL 为工作流版本执行功能提供全面的单元测试覆盖。

#### Scenario: 测试版本验证
- **WHEN** 运行单元测试
- **THEN** 应覆盖以下场景：
  - 正确版本号的执行
  - 版本号不属于工作流的错误处理
  - 版本号不存在的错误处理
  - 执行已发布版本
  - 执行未发布版本的错误处理

## MODIFIED Requirements

### Requirement: 创建执行记录
系统在创建工作流执行记录时，SHALL 执行以下验证步骤：
1. 验证工作流存在
2. 验证版本号属于该工作流
3. 验证版本存在
4. 创建执行记录并返回

## REMOVED Requirements
无
