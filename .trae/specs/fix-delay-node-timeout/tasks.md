# Tasks

- [x] Task 1: 修改延迟节点执行器，优先使用 delay 属性
  - [x] SubTask 1.1: 修改 delay-node.executor.ts，优先读取 `delay` 属性
  - [x] SubTask 1.2: 添加向后兼容逻辑，支持 `timeout` 属性但发出警告日志
  - [x] SubTask 1.3: 确保默认延迟时间为1000ms

- [x] Task 2: 验证修复效果
  - [x] SubTask 2.1: 测试使用 `delay` 属性配置延迟时间的场景
  - [x] SubTask 2.2: 测试向后兼容使用 `timeout` 属性的场景
  - [x] SubTask 2.3: 验证延迟时间超过执行超时时的正确失败行为

# Task Dependencies
- Task 2 依赖 Task 1 完成
