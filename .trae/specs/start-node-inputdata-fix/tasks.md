# Tasks

- [x] Task 1: 修复 workflow.service.ts 中开始节点的 inputData 设置

  - [x] SubTask 1.1: 在 executeNode 中检测开始节点
  - [x] SubTask 1.2: 对于开始节点，从 outputCache 获取输入变量

- [x] Task 2: 验证修复
  - [x] SubTask 2.1: 运行 lint 检查
  - [x] SubTask 2.2: 测试输入变量传递

# Task Dependencies

- [Task 2] depends on [Task 1]
