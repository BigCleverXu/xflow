# Tasks

- [x] Task 1: 分析 inputData 记录机制
  - [x] SubTask 1.1: 查看当前 resolveReferencesInValue 函数的实现
  - [x] SubTask 1.2: 理解 urlVariableRefs 如何传递到 inputData

- [x] Task 2: 修改 resolveReferencesInValue 函数支持引用记录
  - [x] SubTask 2.1: 修改函数签名添加 urlVariableRefs 参数
  - [x] SubTask 2.2: 在解析到引用时添加到 urlVariableRefs
  - [x] SubTask 2.3: 更新调用处传递 urlVariableRefs

- [x] Task 3: 验证修复
  - [x] SubTask 3.1: 运行后端类型检查
  - [x] SubTask 3.2: 运行测试确保功能正常

# Task Dependencies
- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 2]
