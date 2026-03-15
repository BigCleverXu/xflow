# Tasks

- [x] Task 1: 修复 HTTP 请求节点的 inputData 引用路径记录
  - [x] SubTask 1.1: 分析 http-node.executor.ts 中所有引用上游节点数据的位置（bodyParams, headerParams, authParams, queryParams）
  - [x] SubTask 1.2: 构建 logInputData 对象，使用来源节点名称作为键前缀
  - [x] SubTask 1.3: 在 logSuccess 和 logFailure 中传递正确的 inputData
  - [x] SubTask 1.4: 更新 http-node.executor.spec.ts 测试用例验证修复

- [x] Task 2: 修复序列化节点的 inputData 引用路径记录
  - [x] SubTask 2.1: 修改 serialize-node.executor.ts，当引用上游节点时使用来源节点名称
  - [x] SubTask 2.2: 构建 logInputData 对象，格式为 `"来源节点.属性路径": value`
  - [x] SubTask 2.3: 更新 serialize-node.executor.spec.ts 测试用例

- [x] Task 3: 修复反序列化节点的 inputData 引用路径记录
  - [x] SubTask 3.1: 修改 deserialize-node.executor.ts，当引用上游节点时使用来源节点名称
  - [x] SubTask 3.2: 构建 logInputData 对象，格式为 `"来源节点.属性路径": value`
  - [x] SubTask 3.3: 更新 deserialize-node.executor.spec.ts 测试用例

- [x] Task 4: 修复条件判断节点的 inputData 引用路径记录
  - [x] SubTask 4.1: 分析 condition-node.executor.ts 中引用上游节点数据的规则
  - [x] SubTask 4.2: 构建 logInputData 对象，记录所有引用的来源节点路径
  - [x] SubTask 4.3: 更新 condition-node.executor.spec.ts 测试用例

- [x] Task 5: 修复开关节点的 inputData 引用路径记录
  - [x] SubTask 5.1: 分析 switch-node.executor.ts 中引用上游节点数据的规则
  - [x] SubTask 5.2: 构建 logInputData 对象，记录所有引用的来源节点路径
  - [x] SubTask 5.3: 更新 switch-node.executor.spec.ts 测试用例

- [x] Task 6: 修复延迟节点的 inputData 引用路径记录（如有引用）
  - [x] SubTask 6.1: 检查 delay-node.executor.ts 是否有引用上游节点数据
  - [x] SubTask 6.2: 如有引用，修复 inputData 记录逻辑（延迟节点无引用，无需修复）

- [x] Task 7: 运行测试验证所有修复
  - [x] SubTask 7.1: 运行 `pnpm run test` 确保所有测试通过
  - [x] SubTask 7.2: 运行 `pnpm run lint` 确保代码风格正确

# Task Dependencies

- Task 1, Task 2, Task 3, Task 4, Task 5, Task 6 可以并行执行
- Task 7 依赖 Task 1-6 完成
