# Tasks

- [x] Task 1: 后端 - Workflow 实体新增 instanceId 字段
  - [x] SubTask 1.1: 在 workflow.entity.ts 中新增 instanceId 字段
  - [x] SubTask 1.2: 创建数据库迁移脚本，为现有工作流生成 instanceId
  - [x] SubTask 1.3: 修改 create 方法，创建时自动生成 instanceId

- [x] Task 2: 后端 - 新增基于实例ID的执行接口
  - [x] SubTask 2.1: 在 workflow.service.ts 中新增 findByInstanceId 方法
  - [x] SubTask 2.2: 在 workflow.controller.ts 中新增 POST /instance/:instanceId/execute 接口
  - [x] SubTask 2.3: 在 workflow.controller.ts 中新增 GET /instance/:instanceId/execution-info 接口

- [x] Task 3: 后端 - 修改复制工作流逻辑
  - [x] SubTask 3.1: 修改 copyVersion 方法，确保复制时生成新的 instanceId

- [x] Task 4: 前端 - 新增基于实例ID的API方法
  - [x] SubTask 4.1: 在 workflow.ts 中新增 executeByInstanceId 方法
  - [x] SubTask 4.2: 在 workflow.ts 中新增 getExecutionInfoByInstanceId 方法
  - [x] SubTask 4.3: 更新 TypeScript 类型定义

- [x] Task 5: 前端 - 更新执行信息展示
  - [x] SubTask 5.1: 修改 WorkflowList.vue，使用 instanceId 展示请求地址
  - [x] SubTask 5.2: 修改 ExecutionInfoDialog.vue，使用 instanceId 构建请求地址

# Task Dependencies
- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 1]
- [Task 4] depends on [Task 1]
- [Task 5] depends on [Task 2, Task 4]
