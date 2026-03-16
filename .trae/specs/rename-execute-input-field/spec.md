# 重命名执行工作流接口输入字段

## Why

执行工作流接口的输入变量字段当前命名为 `variables`，为保持命名一致性，需要改为 `inputData`，与节点执行上下文中的 `inputData` 命名保持一致。

## What Changes

- **BREAKING**: 将 `ExecuteWorkflowDto` 的 `variables` 字段重命名为 `inputData`
- 更新 `workflow.service.ts` 中所有使用 `executeWorkflowDto.variables` 的地方
- 更新相关测试用例

## Impact

- Affected specs: 工作流执行接口 API
- Affected code:
  - `backend/src/modules/workflow/dto/execute-workflow.dto.ts`
  - `backend/src/modules/workflow/workflow.service.ts`
  - `backend/src/modules/workflow/workflow.controller.spec.ts`

## ADDED Requirements

无新增需求。

## MODIFIED Requirements

### Requirement: 执行工作流接口输入字段命名

执行工作流接口的输入数据字段应命名为 `inputData`，而非 `variables`。

#### Scenario: 通过实例ID执行工作流
- **WHEN** 用户调用 `POST /workflow/instance/:instanceId/execute` 接口
- **THEN** 请求体应使用 `inputData` 字段传递输入数据

**修改前：**
```json
{
  "variables": {
    "userId": "123",
    "name": "test"
  }
}
```

**修改后：**
```json
{
  "inputData": {
    "userId": "123",
    "name": "test"
  }
}
```

## REMOVED Requirements

### Requirement: 使用 variables 字段接收输入数据

**Reason**: 命名不一致，改为 `inputData` 与节点执行上下文保持一致
**Migration**: 调用方需将请求体中的 `variables` 字段改为 `inputData`
