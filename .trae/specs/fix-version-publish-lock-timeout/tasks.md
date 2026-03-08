# Tasks

- [x] Task 1: 修改 WorkflowStatusHistoryService.create() 方法支持事务内操作
  - [x] SubTask 1.1: 添加 EntityManager 可选参数
  - [x] SubTask 1.2: 根据参数选择使用 EntityManager 或默认 repository
  - [x] SubTask 1.3: 更新方法签名和实现

- [x] Task 2: 更新 WorkflowVersionService.publishVersion() 方法
  - [x] SubTask 2.1: 在调用 statusHistoryService.create() 时传入 queryRunner.manager

- [x] Task 3: 更新 WorkflowService.publish() 方法
  - [x] SubTask 3.1: 在调用 statusHistoryService.create() 时传入 queryRunner.manager

# Task Dependencies
- Task 2 依赖 Task 1
- Task 3 依赖 Task 1
- Task 2 和 Task 3 可以并行执行
