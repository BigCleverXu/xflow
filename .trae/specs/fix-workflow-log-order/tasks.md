# Tasks
- [x] Task 1: 创建数据库迁移，添加 sequence 字段
  - [x] 在 workflow_execution_log 表添加 sequence 字段 (INT 类型，允许 NULL，用于后续兼容)
  - [x] 创建索引以支持按 sequence 排序查询

- [x] Task 2: 修改 WorkflowExecutionLog 实体，添加 sequence 属性
  - [x] 在 entity 文件中添加 @Column 装饰器定义 sequence 字段
  - [x] 在 CreateWorkflowExecutionLogDto 中添加 sequence 属性

- [x] Task 3: 修改 WorkflowExecutionLogService，维护序列号
  - [x] 添加 sequence 管理机制（每次创建日志时自增）
  - [x] 修改 findByExecution 方法，按 sequence 排序

- [x] Task 4: 修改 WorkflowService，更新日志创建逻辑
  - [x] 在 execute 和 executeWithProgress 方法中维护序列号
  - [x] 确保每个日志条目都包含正确的 sequence 值

- [x] Task 5: 验证功能
  - [x] 运行单元测试确保现有功能正常
  - [ ] 手动测试工作流执行，验证日志顺序正确

# Task Dependencies
- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 2]
- [Task 4] depends on [Task 3]
