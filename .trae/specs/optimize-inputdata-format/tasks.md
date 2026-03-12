# Tasks

- [x] Task 1: 实现 inputData 格式化方法
  - [x] SubTask 1.1: 在 `NodeExecutionLogger` 类中添加 `formatInputData` 方法
  - [x] SubTask 1.2: 实现嵌套对象的点号路径表示
  - [x] SubTask 1.3: 处理空数据和边界情况

- [x] Task 2: 更新 buildDetails 方法
  - [x] SubTask 2.1: 修改 `buildDetails` 方法使用 `formatInputData` 格式化 inputData
  - [x] SubTask 2.2: 确保 `logInputData` 选项仍然生效

- [x] Task 3: 更新单元测试
  - [x] SubTask 3.1: 添加 `formatInputData` 方法的单元测试
  - [x] SubTask 3.2: 更新现有测试以适配新格式
  - [x] SubTask 3.3: 运行所有测试确保通过

# Task Dependencies
- Task 2 依赖 Task 1
- Task 3 依赖 Task 1、Task 2
