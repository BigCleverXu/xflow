# Tasks

- [x] Task 1: 修改实体和DTO，移除sequence字段
  - [x] SubTask 1.1: 从 `WorkflowExecutionLog` 实体中移除 `sequence` 字段和相关索引
  - [x] SubTask 1.2: 从 `CreateWorkflowExecutionLogDto` 中移除 `sequence` 属性

- [x] Task 2: 修改服务层，移除序列号管理逻辑
  - [x] SubTask 2.1: 从 `WorkflowExecutionLogService` 中移除 `sequenceCache`、`getNextSequence`、`getSequence`、`resetSequence` 方法
  - [x] SubTask 2.2: 修改 `create` 和 `createBatch` 方法，移除序列号相关逻辑
  - [x] SubTask 2.3: 修改所有查询方法，改用 `log_time` 降序排序

- [x] Task 3: 修改工作流服务，移除序列号调用
  - [x] SubTask 3.1: 从 `WorkflowService` 中移除 `resetSequence` 调用

- [x] Task 4: 创建数据库迁移
  - [x] SubTask 4.1: 创建迁移文件删除 `sequence` 字段和相关索引

- [x] Task 5: 更新单元测试
  - [x] SubTask 5.1: 更新相关测试用例，移除序列号相关测试
  - [x] SubTask 5.2: 添加时间戳排序相关测试

- [x] Task 6: 验证功能
  - [x] SubTask 6.1: 运行单元测试确保功能正常
  - [x] SubTask 6.2: 验证日志排序正确性

# Task Dependencies
- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 2]
- [Task 5] depends on [Task 1], [Task 2], [Task 3]
- [Task 6] depends on [Task 4], [Task 5]
