# Tasks

- [x] Task 1: 在 SwitchLogicNodeModel 中添加锚点动态更新机制
  - [x] SubTask 1.1: 分析 LogicFlow 的锚点更新机制，找出触发锚点重绘的方法
  - [x] SubTask 1.2: 重写 setAttributes 方法，监听 switchRules 变化并更新锚点
  - [x] SubTask 1.3: 覆盖 anchors getter 确保返回最新锚点

- [x] Task 2: 验证锚点更新功能
  - [x] SubTask 2.1: 运行 lint 检查代码风格
  - [x] SubTask 2.2: 运行测试确保功能正常

# Task Dependencies
- Task 1 是核心实现，Task 2 依赖 Task 1 完成
