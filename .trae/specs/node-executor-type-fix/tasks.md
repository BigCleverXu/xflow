# Tasks

- [x] Task 1: 修复节点执行器类型名称

  - [x] SubTask 1.1: 修复 switch-node.executor.ts 的注册类型为 `switch-node`
  - [x] SubTask 1.2: 修复 condition-node.executor.ts 的注册类型为 `condition-node`
  - [x] SubTask 1.3: 修复 http-node.executor.ts 的注册类型为 `http-node`
  - [x] SubTask 1.4: 修复 delay-node.executor.ts 的注册类型为 `delay-node`
  - [x] SubTask 1.5: 修复 start-node.executor.ts 的注册类型为 `start-node`
  - [x] SubTask 1.6: 修复 end-node.executor.ts 的注册类型为 `end-node`

- [x] Task 2: 验证修复
  - [x] SubTask 2.1: 运行 lint 检查
  - [x] SubTask 2.2: 测试开关节点执行

# Task Dependencies

- [Task 2] depends on [Task 1]
