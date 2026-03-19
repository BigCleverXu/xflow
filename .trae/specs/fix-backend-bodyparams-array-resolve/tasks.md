# Tasks

- [x] Task 1: 分析后端 bodyParams 处理逻辑
  - [x] SubTask 1.1: 理解当前固定值处理方式
  - [x] SubTask 1.2: 理解引用解析逻辑

- [x] Task 2: 修改 http-node.executor.ts 支持数组/对象值解析
  - [x] SubTask 2.1: 添加辅助函数解析 JSON 字符串中的引用
  - [x] SubTask 2.2: 在处理 fixedValue 时添加 JSON 解析和递归引用解析逻辑

- [x] Task 3: 验证修复
  - [x] SubTask 3.1: 运行后端类型检查
  - [x] SubTask 3.2: 运行测试确保功能正常

# Task Dependencies
- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 2]
