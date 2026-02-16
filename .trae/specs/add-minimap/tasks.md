# Tasks
- [x] Task 1: 在 FlowEditor.vue 中导入 MiniMap 组件
  - [x] SubTask 1.1: 从 @logicflow/extension 导入 MiniMap
  - [x] SubTask 1.2: 使用 LogicFlow.use(MiniMap) 注册插件
- [x] Task 2: 在 LogicFlow 初始化后显示小地图
  - [x] SubTask 2.1: 在 lf.render() 后调用 lf.extension.miniMap.show()
- [x] Task 3: 在工具栏添加小地图切换按钮
  - [x] SubTask 3.1: 在 FlowToolbar.vue 添加 miniMapVisible 状态
  - [x] SubTask 3.2: 添加切换小地图显示/隐藏的处理函数

# Task Dependencies
- Task 2 依赖 Task 1 (需要先注册 MiniMap 插件)
- Task 3 与 Task 1、Task 2 可以并行进行
