# Tasks

- [x] Task 1: 运行前端测试并收集失败信息

  - [x] SubTask 1.1: 执行 pnpm run test
  - [x] SubTask 1.2: 记录所有失败的测试用例
  - [x] SubTask 1.3: 分析失败原因

- [x] Task 2: 运行后端测试并收集失败信息

  - [x] SubTask 2.1: 执行后端测试命令
  - [x] SubTask 2.2: 记录所有失败的测试用例
  - [x] SubTask 2.3: 分析失败原因

- [x] Task 3: 修复前端测试失败
  - [x] SubTask 3.1: 修复类型断言错误
  - [x] SubTask 3.2: 修复测试逻辑错误
  - [x] SubTask 3.3: 更新过时的测试快照

- [x] Task 4: 修复后端测试失败
  - [x] SubTask 4.1: 修复类型断言错误
  - [x] SubTask 4.2: 修复测试逻辑错误
  - [x] SubTask 4.3: 更新测试数据

- [x] Task 5: 验证所有测试通过
  - [x] SubTask 5.1: 运行前端测试验证
  - [x] SubTask 5.2: 运行后端测试验证
  - [x] SubTask 5.3: 确认测试覆盖率

# Task Dependencies

- [Task 3] depends on [Task 1]
- [Task 4] depends on [Task 2]
- [Task 5] depends on [Task 3, Task 4]
