# Tasks

- [x] Task 1: 确认 workflow_execution 表使用状态
  - [x] SubTask 1.1: 检查 workflow.service.ts 中 workflow_execution 表的使用情况
  - [x] SubTask 1.2: 检查 workflow-execution 模块的完整性
  - [x] SubTask 1.3: 确认无需对 workflow_execution 表进行修改

- [x] Task 2: 删除 workflow_node 模块
  - [x] SubTask 2.1: 从 app.module.ts 移除 WorkflowNodeModule 导入
  - [x] SubTask 2.2: 删除 backend/src/modules/workflow-node 目录

- [x] Task 3: 创建删除 workflow_node 表的数据库迁移
  - [x] SubTask 3.1: 创建迁移文件删除 workflow_node 表及其索引和外键
  - [x] SubTask 3.2: 实现 down 方法以支持回滚

- [x] Task 4: 集成 WorkflowStatusHistoryService 到 WorkflowModule
  - [x] SubTask 4.1: 在 workflow.module.ts 中导入 WorkflowStatusHistoryModule
  - [x] SubTask 4.2: 在 workflow.service.ts 中注入 WorkflowStatusHistoryService
  - [x] SubTask 4.3: 在 publish 方法中添加状态历史记录逻辑

- [x] Task 5: 集成 WorkflowStatusHistoryService 到 WorkflowVersionModule
  - [x] SubTask 5.1: 在 workflow-version.module.ts 中导入 WorkflowStatusHistoryModule
  - [x] SubTask 5.2: 在 workflow-version.service.ts 中注入 WorkflowStatusHistoryService
  - [x] SubTask 5.3: 在 publishVersion 方法中添加状态历史记录逻辑

- [x] Task 6: 更新单元测试
  - [x] SubTask 6.1: 更新 workflow.service.spec.ts 测试文件
  - [x] SubTask 6.2: 更新 workflow-version.service.spec.ts 测试文件

- [x] Task 7: 验证系统功能
  - [x] SubTask 7.1: 执行 pnpm run build 验证构建
  - [x] SubTask 7.2: 执行 pnpm run lint 验证代码规范
  - [x] SubTask 7.3: 执行 pnpm run test 验证所有测试通过

# Task Dependencies

- [Task 6] depends on [Task 4, Task 5]
- [Task 7] depends on [Task 1, Task 2, Task 3, Task 6]
