# Tasks

- [x] Task 1: 修复反序列化节点的 inputData 记录来源节点名称
  - [x] SubTask 1.1: 修改 `createNodeLogger(context)` 为 `createNodeLogger(context, { logInputData: false })`
  - [x] SubTask 1.2: 在 `logSuccess` 调用中添加 `inputData: logInputData` 参数

- [x] Task 2: 运行测试验证
  - [x] SubTask 2.1: 运行 `pnpm run test` 确保所有测试通过
  - [x] SubTask 2.2: 运行 `pnpm run lint` 确保代码风格正确

# Task Dependencies

- Task 2 依赖 Task 1 完成
