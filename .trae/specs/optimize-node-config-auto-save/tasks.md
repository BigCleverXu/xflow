# Tasks

* [x] Task 1: 修改 NodeConfig 组件，增加 save 事件发射机制
  * [x] SubTask 1.1: 在 emit 定义中添加 save 事件类型
  * [x] SubTask 1.2: 在 handleSaveConfig 方法中，成功保存后 emit 'save' 事件

* [x] Task 2: 修改 WorkflowEditor 组件，实现自动保存逻辑
  * [x] SubTask 2.1: 添加 handleNodeConfigSave 方法处理节点配置保存事件
  * [x] SubTask 2.2: 在 NodeConfig 组件上绑定 @save 事件监听器
  * [x] SubTask 2.3: 实现保存状态管理和错误处理
  * [x] SubTask 2.4: 确保保存成功后更新 hasUnsavedChanges 状态

* [x] Task 3: 测试和验证
  * [x] SubTask 3.1: 运行 lint 检查代码规范
  * [x] SubTask 3.2: 运行 typecheck 检查类型
  * [x] SubTask 3.3: 验证代码实现符合规范

# Task Dependencies

* [Task 2] depends on [Task 1]
* [Task 3] depends on [Task 1, Task 2]
