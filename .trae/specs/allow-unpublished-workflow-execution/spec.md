# 工作流执行发布限制差异化 Spec

## Why
当前系统存在两种工作流执行方式：接口调用（`/workflow/instance/:instanceId/execute`）和前端页面按钮触发。之前的修复在 `WorkflowExecutionService.start` 方法中添加了版本发布状态验证，导致前端页面触发执行也受到"必须先发布"的限制。需要区分这两种执行方式，保持接口调用的发布限制，同时允许前端页面执行未发布的版本。

## What Changes
- 修改 `WorkflowExecutionService.start` 方法，添加可选参数 `skipPublishCheck` 控制是否跳过发布验证
- 修改 `WorkflowExecutionService.create` 方法，添加可选参数 `skipPublishCheck` 并传递给执行流程
- 前端调用时传递 `skipPublishCheck: true` 绕过发布限制
- 接口调用保持原有的发布限制不变

## Impact
- Affected specs: 工作流执行功能
- Affected code: 
  - `backend/src/modules/workflow-execution/workflow-execution.service.ts`
  - `backend/src/modules/workflow-execution/dto/create-workflow-execution.dto.ts`
  - `backend/src/modules/workflow-execution/workflow-execution.service.spec.ts`
  - `src/api/workflow-execution.ts`
  - `src/composables/useFlowExecutor.ts`

## ADDED Requirements

### Requirement: 差异化发布验证
系统 SHALL 根据执行来源区分是否需要验证版本发布状态。

#### Scenario: 接口调用执行
- **WHEN** 通过 `/workflow/instance/:instanceId/execute` 接口执行工作流
- **THEN** 系统应验证版本是否已发布，未发布则拒绝执行

#### Scenario: 前端页面触发执行
- **WHEN** 通过前端页面按钮触发工作流执行
- **THEN** 系统应允许执行未发布的版本，无需发布验证

### Requirement: 可选的发布验证跳过
系统 SHALL 支持通过参数控制是否跳过发布验证。

#### Scenario: 创建执行记录时指定跳过发布验证
- **WHEN** 创建执行记录时传递 `skipPublishCheck: true`
- **THEN** 系统应在后续启动执行时跳过版本发布状态验证

#### Scenario: 创建执行记录时不跳过发布验证
- **WHEN** 创建执行记录时不传递或传递 `skipPublishCheck: false`
- **THEN** 系统应在启动执行时验证版本发布状态

## MODIFIED Requirements

### Requirement: 创建执行记录
系统在创建工作流执行记录时，SHALL 支持可选的 `skipPublishCheck` 参数：
1. 验证工作流存在
2. 验证版本号属于该工作流
3. 验证版本存在
4. 记录 `skipPublishCheck` 标志
5. 创建执行记录并返回

### Requirement: 启动执行
系统在启动工作流执行时，SHALL 根据执行记录中的 `skipPublishCheck` 标志决定是否验证版本发布状态：
1. 如果 `skipPublishCheck` 为 true，跳过发布验证
2. 如果 `skipPublishCheck` 为 false 或未设置，验证版本是否已发布

## REMOVED Requirements
无
