# Tasks

- [x] Task 1: 优化 HTTP 节点的 inputData 格式
  - [x] SubTask 1.1: 移除 bodyParams 的 `body.{key}<-` 前缀，改为 `{来源节点名称}.{字段路径}`
  - [x] SubTask 1.2: 移除 headerParams 的 `header.{key}<-` 前缀，改为 `{来源节点名称}.{字段路径}`
  - [x] SubTask 1.3: 移除 authParams 的 `auth.{key}<-` 前缀，改为 `{来源节点名称}.{字段路径}`
  - [x] SubTask 1.4: 移除 queryParams 的 `query.{key}<-` 前缀，改为 `{来源节点名称}.{字段路径}`
  - [x] SubTask 1.5: 移除 URL 变量的 `url.` 前缀，改为 `{来源节点名称}.{字段路径}`
  - [x] SubTask 1.6: 处理多个参数引用同一节点属性时的去重问题

- [x] Task 2: 验证反序列化节点的 inputData 格式
  - [x] SubTask 2.1: 检查 deserialize-node.executor.ts 的 inputData 格式是否正确
  - [x] SubTask 2.2: 如有问题，修复为 `{来源节点名称}.{字段路径}` 格式（格式已正确，无需修复）

- [x] Task 3: 运行测试验证
  - [x] SubTask 3.1: 运行 `pnpm run test` 确保所有测试通过
  - [x] SubTask 3.2: 运行 `pnpm run lint` 确保代码风格正确

# Task Dependencies

- Task 1 和 Task 2 可以并行执行
- Task 3 依赖 Task 1-2 完成
