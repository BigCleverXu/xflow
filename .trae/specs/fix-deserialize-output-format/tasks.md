# Tasks

- [x] Task 1: 修复反序列化节点执行器的输出数据格式
  - [x] SubTask 1.1: 修改 `deserialize-node.executor.ts` 中的 `outputData` 变量赋值，直接使用 `parsedValue` 而非包装在对象中
  - [x] SubTask 1.2: 更新相关测试用例以验证正确的输出格式

- [x] Task 2: 运行测试验证修复
  - [x] SubTask 2.1: 运行后端单元测试确保所有测试通过
  - [x] SubTask 2.2: 验证输出格式符合预期

# Task Dependencies
- Task 2 依赖 Task 1
