# 接口优化整合规范

## Why

系统中存在多处接口功能重复问题，导致代码冗余、维护成本增加、API设计不一致。主要问题包括：
1. 工作流执行接口存在两套：通过工作流ID执行和通过实例ID执行
2. 工作流执行信息获取接口存在两套：通过工作流ID和通过实例ID
3. 工作流发布接口存在两套：workflow模块和workflow-version模块各有一套

## What Changes

- **BREAKING**: 删除 `POST /workflow/:id/execute` 接口，保留 `POST /workflow/instance/:instanceId/execute` 接口
- **BREAKING**: 删除 `GET /workflow/:id/execution-info` 接口，保留 `GET /workflow/instance/:instanceId/execution-info` 接口
- **BREAKING**: 删除 `POST /workflow-version/publish/:workflowId/:versionNumber` 接口，保留 `POST /workflow/:id/publish` 接口
- 更新前端API调用，迁移至保留的实例ID接口
- 更新API文档，移除冗余接口说明

## Impact

- Affected specs: 工作流执行能力、工作流发布能力
- Affected code:
  - `backend/src/modules/workflow/workflow.controller.ts`
  - `backend/src/modules/workflow-version/workflow-version.controller.ts`
  - `src/api/workflow.ts`
  - `src/composables/useFlowExecutor.ts`
  - `backend/docs/API.md`

## ADDED Requirements

### Requirement: 统一工作流执行接口

系统应提供单一的工作流执行接口，通过实例ID（instanceId）执行工作流。

#### Scenario: 通过实例ID执行工作流
- **WHEN** 用户调用 `POST /workflow/instance/:instanceId/execute` 接口
- **THEN** 系统根据实例ID查找对应工作流并执行
- **AND** 返回执行结果包含 executionId、status、output 等信息

#### Scenario: 实例ID不存在
- **WHEN** 用户调用执行接口但实例ID不存在
- **THEN** 系统返回404错误，提示工作流不存在

### Requirement: 统一工作流执行信息接口

系统应提供单一的工作流执行信息获取接口，通过实例ID获取执行信息。

#### Scenario: 通过实例ID获取执行信息
- **WHEN** 用户调用 `GET /workflow/instance/:instanceId/execution-info` 接口
- **THEN** 系统返回工作流的执行URL、输入变量、输出变量等信息

### Requirement: 统一工作流发布接口

系统应提供单一的工作流发布接口，通过工作流ID发布指定版本。

#### Scenario: 发布工作流指定版本
- **WHEN** 用户调用 `POST /workflow/:id/publish?versionNumber=N` 接口
- **THEN** 系统将指定版本发布
- **AND** 更新工作流状态为已发布

#### Scenario: 发布工作流当前版本
- **WHEN** 用户调用 `POST /workflow/:id/publish` 接口（不传versionNumber）
- **THEN** 系统发布当前最新版本

## MODIFIED Requirements

### Requirement: 前端API调用迁移

前端代码需更新API调用方式，使用保留的实例ID接口。

#### Scenario: 工作流执行调用
- **WHEN** 前端需要执行工作流
- **THEN** 使用 `workflowApi.executeByInstanceId(instanceId, data)` 方法

#### Scenario: 工作流执行信息获取
- **WHEN** 前端需要获取工作流执行信息
- **THEN** 使用 `workflowApi.getExecutionInfoByInstanceId(instanceId)` 方法

## REMOVED Requirements

### Requirement: 通过工作流ID执行工作流接口

**Reason**: 与实例ID执行接口功能重复，实例ID是业务对外暴露的唯一标识，更符合实际使用场景。

**Migration**: 使用 `POST /workflow/instance/:instanceId/execute` 替代 `POST /workflow/:id/execute`

### Requirement: 通过工作流ID获取执行信息接口

**Reason**: 与实例ID获取接口功能重复。

**Migration**: 使用 `GET /workflow/instance/:instanceId/execution-info` 替代 `GET /workflow/:id/execution-info`

### Requirement: workflow-version模块的发布接口

**Reason**: 与workflow模块的发布接口功能重复，workflow模块的接口设计更简洁且支持可选版本号参数。

**Migration**: 使用 `POST /workflow/:id/publish?versionNumber=N` 替代 `POST /workflow-version/publish/:workflowId/:versionNumber`
