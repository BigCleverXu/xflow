# Tasks

- [x] Task 1: 修改依赖检查逻辑
  - [x] SubTask 1.1: 在 `checkDependencies` 函数中识别结束节点
  - [x] SubTask 1.2: 对结束节点使用"至少一个依赖已执行"的检查策略
  - [x] SubTask 1.3: 对其他节点保持"所有依赖都已执行"的检查策略

- [x] Task 2: 确保数据收集正确
  - [x] SubTask 2.1: 验证结束节点能正确收集已执行分支的数据
  - [x] SubTask 2.2: 确保未执行分支的引用值为 undefined

- [x] Task 3: 更新单元测试
  - [x] SubTask 3.1: 添加结束节点连接条件节点多分支的测试
  - [x] SubTask 3.2: 添加结束节点连接开关节点多分支的测试
  - [x] SubTask 3.3: 运行所有测试确保通过

# Task Dependencies
- Task 2 依赖 Task 1
- Task 3 依赖 Task 1、Task 2
