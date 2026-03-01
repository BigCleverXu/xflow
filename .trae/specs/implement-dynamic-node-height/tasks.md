# Tasks

- [x] Task 1: 在 BaseNodeView 中实现 ResizeObserver 高度监听机制
  - [x] SubTask 1.1: 添加 resizeObserver 私有属性
  - [x] SubTask 1.2: 修改 setHtml 方法，创建内容容器并监听其尺寸变化
  - [x] SubTask 1.3: 在尺寸变化回调中更新 model.height，应用最小/最大高度限制
  - [x] SubTask 1.4: 实现 onDestroy 方法，清理 ResizeObserver

- [x] Task 2: 验证高度动态适配功能
  - [x] SubTask 2.1: 运行 lint 检查代码风格
  - [x] SubTask 2.2: 运行测试确保功能正常

# Task Dependencies
- Task 2 依赖 Task 1 完成
