# Tasks - 实现自动布局功能

## Task Dependencies
- Task 2 依赖 Task 1
- Task 3 依赖 Task 2
- Task 4 依赖 Task 2
- Task 5 依赖 Task 3 和 Task 4

## Tasks

- [x] Task 1: 安装 @logicflow/layout 依赖
  - [x] SubTask 1.1: 执行 pnpm add @logicflow/layout 安装依赖
  - [x] SubTask 1.2: 验证依赖安装成功

- [x] Task 2: 在 useLogicFlow.ts 中注册 Dagre 插件
  - [x] SubTask 2.1: 导入 Dagre 插件
  - [x] SubTask 2.2: 在 initLogicFlow 函数中注册插件

- [x] Task 3: 在 useFlowActions.ts 中实现 handleAutoLayout 方法
  - [x] SubTask 3.1: 添加 isLayouting 状态 ref
  - [x] SubTask 3.2: 实现 handleAutoLayout 函数，包含布局参数配置
  - [x] SubTask 3.3: 添加节点数量检查逻辑
  - [x] SubTask 3.4: 添加 fitView 调用
  - [x] SubTask 3.5: 返回 handleAutoLayout 和 isLayouting

- [x] Task 4: 在 FlowToolbar.vue 中添加自动布局按钮
  - [x] SubTask 4.1: 导入 Grid3x3 图标
  - [x] SubTask 4.2: 添加 props: isLayouting, isRunning
  - [x] SubTask 4.3: 添加 emit: 'auto-layout'
  - [x] SubTask 4.4: 在工具栏添加自动布局按钮，保持样式一致

- [x] Task 5: 在 FlowEditor.vue 中集成自动布局功能
  - [x] SubTask 5.1: 从 useFlowActions 获取 handleAutoLayout 和 isLayouting
  - [x] SubTask 5.2: 传递 isLayouting 到 FlowToolbar
  - [x] SubTask 5.3: 绑定 auto-layout 事件处理

- [x] Task 6: 运行 lint 和 typecheck 验证代码规范