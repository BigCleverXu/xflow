# Tasks
- [x] Task 1: 更新前端界面
  - [x] SubTask 1.1: 删除状态筛选 Select 组件及其父容器
  - [x] SubTask 1.2: 移除 Select、SelectTrigger、SelectContent、SelectItem 组件导入
  - [x] SubTask 1.3: 移除 `filterStatus` 状态变量
  - [x] SubTask 1.4: 移除 `handleFilter` 函数
  - [x] SubTask 1.5: 移除 `filterStatus` 在 `fetchWorkflows` 调用中的使用

- [x] Task 2: 更新后端接口
  - [x] SubTask 2.1: 从 `QueryWorkflowDto` 接口移除 `status` 字段
  - [x] SubTask 2.2: 从 controller 移除 status 相关的 ApiQuery 装饰器
  - [x] SubTask 2.3: 从 service 的 findAll 方法移除 status 筛选逻辑

- [x] Task 3: 验证功能正常
  - [x] SubTask 3.1: 运行 lint 检查
  - [x] SubTask 3.2: 运行测试验证

# Task Dependencies
- Task 2 依赖 Task 1
- Task 3 依赖 Task 1 和 Task 2
- Task 1.1 和 Task 1.2 可以并行执行
- Task 2.1、Task 2.2、Task 2.3 可以并行执行
- Task 3.1 和 Task 3.2 可以并行执行
