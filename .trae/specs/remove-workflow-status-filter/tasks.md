# Tasks
- [ ] Task 1: 前端移除状态筛选功能
  - [ ] SubTask 1.1: 删除状态筛选 Select 组件（第11-20行）
  - [ ] SubTask 1.2: 删除 `filterStatus` 状态变量
  - [ ] SubTask 1.3: 删除 `handleFilter` 函数
  - [ ] SubTask 1.4: 更新 `fetchWorkflows` 函数，移除 status 参数
  - [ ] SubTask 1.5: 从 `WorkflowListParams` 接口移除 `status` 字段

- [ ] Task 2: 后端移除状态筛选功能
  - [ ] SubTask 2.1: 从 `QueryWorkflowDto` 接口移除 `status` 字段
  - [ ] SubTask 2.2: 从 controller 移除 status 相关的 ApiQuery 装饰器
  - [ ] SubTask 2.3: 从 service 的 findAll 方法移除 status 筛选逻辑

- [ ] Task 3: 验证功能正常
  - [ ] SubTask 3.1: 运行 lint 检查
  - [ ] SubTask 3.2: 运行测试验证

# Task Dependencies
- Task 2 依赖 Task 1
- Task 3 依赖 Task 1 和 Task 2
