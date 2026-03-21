# Tasks - 实现导出工作流图片功能

## Task Dependencies
- Task 2 依赖 Task 1
- Task 3 依赖 Task 2
- Task 4 依赖 Task 2
- Task 5 依赖 Task 3 和 Task 4

## Tasks

- [x] Task 1: 在 useLogicFlow.ts 中注册 Snapshot 插件
  - [x] SubTask 1.1: 导入 Snapshot 插件
  - [x] SubTask 1.2: 在 initLogicFlow 函数中注册插件

- [x] Task 2: 在 useFlowActions.ts 中实现 handleExportSnapshot 方法
  - [x] SubTask 2.1: 添加 isExporting 状态 ref
  - [x] SubTask 2.2: 实现 handleExportSnapshot 函数，包含导出参数配置
  - [x] SubTask 2.3: 添加节点数量检查逻辑
  - [x] SubTask 2.4: 添加错误处理
  - [x] SubTask 2.5: 返回 handleExportSnapshot 和 isExporting

- [x] Task 3: 在 FlowToolbar.vue 中添加导出图片按钮
  - [x] SubTask 3.1: 导入 Download 图标
  - [x] SubTask 3.2: 添加 isExporting prop
  - [x] SubTask 3.3: 添加 emit: 'export-snapshot'
  - [x] SubTask 3.4: 在工具栏添加导出图片按钮，保持样式一致

- [x] Task 4: 在 FlowEditor.vue 中集成导出功能
  - [x] SubTask 4.1: 从 useFlowActions 获取 handleExportSnapshot 和 isExporting
  - [x] SubTask 4.2: 传递 isExporting 到 FlowToolbar
  - [x] SubTask 4.3: 绑定 export-snapshot 事件处理

- [x] Task 5: 运行 lint 和 typecheck 验证代码规范