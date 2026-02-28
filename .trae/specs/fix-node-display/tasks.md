# Tasks

- [x] Task 1: 隐藏LogicFlow默认text渲染
  - [x] SubTask 1.1: 在BaseNodeView中重写getTextStyle方法，返回隐藏样式
  - [x] SubTask 1.2: 或者在setHtml中设置text元素不可见

- [x] Task 2: 调整节点宽度
  - [x] SubTask 2.1: 更新BaseNodeModel中的getDefaultWidth方法，将宽度从200调整为220
  - [x] SubTask 2.2: 确保卡片内容区域正确显示

- [x] Task 3: 验证修复
  - [x] SubTask 3.1: 验证节点只显示一个名称
  - [x] SubTask 3.2: 验证节点宽度正确

# Task Dependencies
- [Task 3] depends on [Task 1, Task 2]
