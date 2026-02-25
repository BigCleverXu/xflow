# Tasks

- [x] Task 1: 修复 InputVariableItem.vue 子属性添加逻辑
  - [x] SubTask 1.1: 修改组件内部直接处理添加子属性逻辑，而非通过事件冒泡
  - [x] SubTask 1.2: 移除模板中错误的 @add-child 事件处理

- [x] Task 2: 修复 OutputVariableItem.vue 子属性添加逻辑
  - [x] SubTask 2.1: 修改组件内部直接处理添加子属性逻辑
  - [x] SubTask 2.2: 移除模板中错误的 @add-child 事件处理

- [x] Task 3: 运行单元测试验证修复
  - [x] SubTask 3.1: 执行所有相关单元测试
  - [x] SubTask 3.2: 确保测试全部通过

# Task Dependencies
- Task 2 依赖 Task 1（保持一致性）
- Task 3 依赖 Task 1 和 Task 2
