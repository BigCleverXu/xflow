# Tasks

## 后端任务

- [x] Task 1: 创建数据库迁移文件
  - [x] SubTask 1.1: 创建迁移文件 `AddInstanceIdToLog`，添加 `instance_id` 字段到 `workflow_execution_log` 表
  - [x] SubTask 1.2: 添加 `instance_id` 字段的索引

- [x] Task 2: 更新后端实体和DTO
  - [x] SubTask 2.1: 在 `WorkflowExecutionLog` 实体中添加 `instanceId` 属性
  - [x] SubTask 2.2: 在 `CreateWorkflowExecutionLogDto` 中添加 `instanceId` 属性
  - [x] SubTask 2.3: 在 `BatchCreateLogDto` 中添加 `instanceId` 属性

- [x] Task 3: 更新后端服务层
  - [x] SubTask 3.1: 在 `WorkflowExecutionLogService` 中添加 `findByInstanceId` 方法
  - [x] SubTask 3.2: 更新 `createBatch` 方法，支持填充 `instanceId`

- [x] Task 4: 更新后端控制器
  - [x] SubTask 4.1: 添加 `GET /workflow-execution-log/instance/:instanceId` 端点
  - [x] SubTask 4.2: 添加 Swagger API 文档注解

## 前端任务

- [x] Task 5: 更新前端类型定义
  - [x] SubTask 5.1: 在 `src/types/api/index.ts` 中更新 `WorkflowExecutionLog` 类型
  - [x] SubTask 5.2: 更新 `CreateWorkflowExecutionLogDto` 类型

- [x] Task 6: 更新前端API
  - [x] SubTask 6.1: 在 `src/api/workflow-execution-log.ts` 中添加 `getByInstanceId` 方法
  - [x] SubTask 6.2: 在 `src/api/log.ts` 中添加 `getLogsByInstanceId` 方法

- [x] Task 7: 更新前端日志Store
  - [x] SubTask 7.1: 添加 `fetchLogsByInstanceId` 方法
  - [x] SubTask 7.2: 添加分页状态管理

- [x] Task 8: 更新日志抽屉组件
  - [x] SubTask 8.1: `LogDrawer.vue` 添加 `instanceId` prop
  - [x] SubTask 8.2: `LogPanel.vue` 添加分页功能
  - [x] SubTask 8.3: `FlowEditor.vue` 传递 `instanceId` 参数到日志抽屉

## 验证任务

- [x] Task 9: 验证功能
  - [x] SubTask 9.1: 验证数据库迁移成功执行
  - [x] SubTask 9.2: 验证后端API按 `instanceId` 查询日志正常工作
  - [x] SubTask 9.3: 验证前端抽屉组件正确接收和使用 `instanceId` 参数
  - [x] SubTask 9.4: 验证分页功能正常工作

# Task Dependencies

- Task 1 应最先完成，为后续任务提供数据库基础
- Task 2 依赖 Task 1
- Task 3 依赖 Task 2
- Task 4 依赖 Task 3
- Task 5 可与 Task 2 并行
- Task 6 依赖 Task 5
- Task 7 依赖 Task 6
- Task 8 依赖 Task 7
- Task 9 依赖所有其他任务完成
