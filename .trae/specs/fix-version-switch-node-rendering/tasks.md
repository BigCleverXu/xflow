# Tasks

- [x] Task 1: 分析并修复节点高度初始化问题

  - [x] SubTask 1.1: 在 BaseHtmlNodeModel 中保存和恢复节点高度
  - [x] SubTask 1.2: 修改 setAttributes 方法使用保存的高度
  - [x] SubTask 1.3: 确保节点高度在版本切换时正确传递

- [x] Task 2: 优化节点渲染时序

  - [x] SubTask 2.1: 改进 BaseNodeView 中 isFirstRender 的处理逻辑
  - [x] SubTask 2.2: 优化 ResizeObserver 的首次触发时机
  - [x] SubTask 2.3: 添加渲染状态标记避免重复计算

- [x] Task 3: 测试验证修复效果
  - [x] SubTask 3.1: 测试版本切换时节点渲染稳定性
  - [x] SubTask 3.2: 测试不同节点类型的高度保持
  - [x] SubTask 3.3: 验证节点内容无遮挡

# Task Dependencies

- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 1, Task 2]
