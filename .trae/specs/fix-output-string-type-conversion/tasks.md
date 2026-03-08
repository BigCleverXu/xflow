# Tasks

- [x] Task 1: 创建 end-node.executor.spec.ts 单元测试文件
  - [x] SubTask 1.1: 测试对象转字符串类型转换
  - [x] SubTask 1.2: 测试数组转字符串类型转换
  - [x] SubTask 1.3: 测试基本类型转字符串保持原有行为
  - [x] SubTask 1.4: 测试 null 和 undefined 处理

- [x] Task 2: 修复 convertValueToType 函数
  - [x] SubTask 2.1: 修改 STRING 类型的转换逻辑，对对象和数组使用 JSON.stringify

- [x] Task 3: 运行测试验证修复
  - [x] SubTask 3.1: 运行 end-node.executor.spec.ts 测试
  - [x] SubTask 3.2: 确保所有测试通过

# Task Dependencies
- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 2]
