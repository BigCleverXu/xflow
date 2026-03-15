# Tasks

- [x] Task 1: 修复反序列化节点输出数据结构
  - [x] SubTask 1.1: 修改 `deserialize-node.executor.ts` 中的 `outputData` 变量赋值，将 `parsedValue` 包装在 `outputData` 属性下

- [x] Task 2: 更新单元测试
  - [x] SubTask 2.1: 更新 `deserialize-node.executor.spec.ts` 中的测试用例，验证输出数据包含 `outputData` 包装

- [x] Task 3: 运行测试验证修复
  - [x] SubTask 3.1: 运行后端单元测试确保所有测试通过
  - [x] SubTask 3.2: 验证输出格式符合预期

# Task Dependencies
- Task 2 依赖 Task 1
- Task 3 依赖 Task 1, Task 2
