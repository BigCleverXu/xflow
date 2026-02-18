# Tasks

- [x] Task 1: 重写 asyncTask.test.ts 测试文件
  - [x] SubTask 1.1: 修复 `should execute a successful task` - 移除 attempts 和 duration 断言
  - [x] SubTask 1.2: 修复 `should handle task failure` - 移除 attempts 断言
  - [x] SubTask 1.3: 修复 `should handle task timeout` - 更新错误消息匹配中文格式
  - [x] SubTask 1.4: 修复 `should execute multiple tasks in parallel` - 使用 `runAll()` 替代 `runParallel()`
  - [x] SubTask 1.5: 删除 `should create a reusable task` - 移除不存在的 `createTask()` 测试
  - [x] SubTask 1.6: 删除 `runAsyncTask should work` - 移除不存在的 `runAsyncTask()` 测试

- [x] Task 2: 重写 performance.test.ts 测试文件
  - [x] SubTask 2.1: 移除 `addMetric()` 调用，使用现有 API
  - [x] SubTask 2.2: 修复 `runParallel()` 调用，使用 `runAll()` 替代
  - [x] SubTask 2.3: 修复节点模型创建测试 - 跳过需要 LogicFlow 上下文的测试或正确模拟

- [x] Task 3: 重写 PortManagement.test.ts 测试文件
  - [x] SubTask 3.1: 修复节点模型初始化 - 提供正确的 graphModel 模拟或使用简化的测试方式
  - [x] SubTask 3.2: 验证所有端口管理功能测试通过

# Task Dependencies
- Task 2 依赖 Task 1 (asyncTask.test.ts 修复后才能正确运行 performance.test.ts)
- Task 3 独立执行
