# 移除工作流列表状态筛选功能 Spec

## Why
用户要求删除工作流列表的状态筛选功能，简化界面和接口。

## What Changes
- 从前端 `WorkflowList.vue` 中删除状态筛选 Select 组件
- 移除 `filterStatus` 状态变量和 `handleFilter` 函数
- 从前端 API `WorkflowListParams` 接口中移除 `status` 字段
- 从后端 `QueryWorkflowDto` 接口中移除 `status` 字段
- 从后端 controller 中移除 status 相关的 ApiQuery 装饰器
- 从后端 service 的 findAll 方法中移除 status 筛选逻辑

## Impact
- Affected code:
  - `src/views/WorkflowList.vue` - 前端界面
  - `src/api/workflow.ts` - 前端 API 接口定义
  - `backend/src/modules/workflow/workflow.controller.ts` - 后端控制器
  - `backend/src/modules/workflow/workflow.service.ts` - 后端服务
  - `tests/views/WorkflowList.test.ts` - 相关测试（如果存在）

## REMOVED Requirements
### Requirement: 工作流列表状态筛选功能
**Reason**: 用户要求移除此功能
**Migration**: 无需迁移，用户仍可通过名称搜索工作流
