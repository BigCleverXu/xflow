# 修复删除接口状态码不一致问题 Spec

## Why
当前系统在调用删除接口时出现状态码与功能结果不一致的问题：接口实际执行删除操作成功，但返回的HTTP状态码为204，导致前端弹窗错误地显示"删除失败"。这是因为前端HTTP客户端期望所有成功响应都返回200状态码并包含符合ApiResponse规范的JSON响应体，而204状态码不符合这一规范。

## What Changes
- 修改 workflow.controller.ts 的删除接口，将HTTP状态码从204改为200
- 修改删除接口的返回类型，确保返回符合ApiResponse规范的响应体
- 更新API文档中的状态码描述

## Impact
- Affected specs: frontend-api-integration
- Affected code: 
  - backend/src/modules/workflow/workflow.controller.ts
  - backend/src/modules/workflow/workflow.service.spec.ts (测试用例)

## ADDED Requirements

### Requirement: 删除接口响应规范
删除接口成功执行时，系统SHALL返回HTTP状态码200，并包含符合ApiResponse规范的JSON响应体。

#### Scenario: 删除工作流成功
- **WHEN** 用户删除一个存在的工作流
- **THEN** 系统返回HTTP状态码200
- **AND** 响应体包含 `{ code: 0, message: 'success', data: null }`

#### Scenario: 删除工作流失败（工作流不存在）
- **WHEN** 用户删除一个不存在的工作流
- **THEN** 系统返回HTTP状态码404
- **AND** 响应体包含错误信息

## MODIFIED Requirements

### Requirement: 工作流删除接口
工作流删除接口 `DELETE /workflow/:id` 的响应格式需要修改：

**修改前**:
- 状态码: 204 No Content
- 响应体: 无

**修改后**:
- 状态码: 200 OK
- 响应体: `{ code: 0, message: 'success', data: null }`

## REMOVED Requirements
无
