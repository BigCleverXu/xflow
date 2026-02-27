# Tasks
- [ ] Task 1: 修复 ConditionExecutor.test.ts 的 mock，添加 execution 方法
  - [ ] SubTask 1.1: 查看测试文件中的 mock 定义
  - [ ] SubTask 1.2: 添加 execution: vi.fn() 到 mockLogStore
  - [ ] SubTask 1.3: 运行测试确认修复
- [ ] Task 2: 检查其他测试文件的 mock 是否完整
  - [ ] SubTask 2.1: 检查所有测试文件
  - [ ] SubTask 2.2: 修复其他缺失的 mock 方法
- [ ] Task 3: 验证所有测试通过
  - [ ] SubTask 3.1: 运行完整测试套件
  - [ ] SubTask 3.2: 确认所有测试通过

# Task Dependencies
- Task 2 依赖 Task 1
- Task 3 依赖 Task 1 和 Task 2
