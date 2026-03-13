# Tasks

- [x] Task 1: 分析并定位抖动根本原因
  - [x] SubTask 1.1: 确认ResizeObserver触发时机和高度计算逻辑
  - [x] SubTask 1.2: 确认属性更新后节点重新渲染的流程
  - [x] SubTask 1.3: 确认isFirstRender和hasCompletedFirstRender状态在属性更新后的行为

- [x] Task 2: 修复BaseNodeView中的高度计算和状态管理
  - [x] SubTask 2.1: 将isFirstRender和hasCompletedFirstRender状态持久化到节点模型
  - [x] SubTask 2.2: 在setHtml方法中恢复渲染状态，避免重复首次渲染逻辑
  - [x] SubTask 2.3: 优化ResizeObserver回调，增加对属性更新场景的处理
  - [x] SubTask 2.4: 在高度稳定后将高度保存到model._savedHeight

- [x] Task 3: 修复BaseHtmlNodeModel中的高度持久化
  - [x] SubTask 3.1: 添加setSavedHeight方法用于更新保存的高度
  - [x] SubTask 3.2: 在高度变化时同步更新properties.height

- [x] Task 4: 修复useNodeConfig中的保存逻辑
  - [x] SubTask 4.1: 在保存配置时包含当前节点高度到properties中
  - [x] SubTask 4.2: 确保保存后节点使用已保存的高度而非重新计算

- [x] Task 5: 测试验证修复效果
  - [x] SubTask 5.1: 测试普通节点保存配置后是否无抖动
  - [x] SubTask 5.2: 测试Switch节点保存配置后是否无抖动
  - [x] SubTask 5.3: 测试Condition节点保存配置后是否无抖动
  - [x] SubTask 5.4: 测试新创建节点的渲染是否正常

# Task Dependencies
- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 1]
- [Task 4] depends on [Task 2, Task 3]
- [Task 5] depends on [Task 2, Task 3, Task 4]
