# Tasks

- [x] Task 1: 修改后端 DTO 和实体，添加 skipPublishCheck 字段
  - [x] SubTask 1.1: 在 CreateWorkflowExecutionDto 中添加可选的 skipPublishCheck 字段
  - [x] SubTask 1.2: 在 WorkflowExecution 实体中添加 skipPublishCheck 字段

- [x] Task 2: 修改后端服务逻辑，支持差异化发布验证
  - [x] SubTask 2.1: 修改 WorkflowExecutionService.create 方法，保存 skipPublishCheck 标志
  - [x] SubTask 2.2: 修改 WorkflowExecutionService.start 方法，根据 skipPublishCheck 决定是否验证发布状态

- [x] SubTask 3: 修改前端调用，传递 skipPublishCheck 参数
  - [x] SubTask 3.1: 修改 workflow-execution.ts API，在 create 方法中支持 skipPublishCheck 参数
  - [x] SubTask 3.2: 修改 useFlowExecutor.ts，在调用 create 时传递 skipPublishCheck: true

- [x] Task 4: 添加单元测试
  - [x] SubTask 4.1: 测试前端触发执行未发布版本（skipPublishCheck: true）
  - [x] SubTask 4.2: 测试接口调用执行未发布版本（skipPublishCheck: false）应失败
  - [x] SubTask 4.3: 测试接口调用执行已发布版本应成功

- [x] Task 5: 验证修复后的功能
  - [x] SubTask 5.1: 运行所有单元测试确保通过
  - [x] SubTask 5.2: 运行 lint 检查确保代码质量

# Task Dependencies
- Task 2 依赖 Task 1（需要先添加字段）
- Task 3 依赖 Task 1 和 Task 2（需要后端支持）
- Task 4 依赖 Task 1、Task 2 和 Task 3
- Task 5 依赖所有其他任务
