# Tasks

- [x] Task 1: 修改 useNodeConfig composable 添加输出变量状态管理
  - [x] SubTask 1.1: 添加 `outputVariables` ref 变量
  - [x] SubTask 1.2: 在 `initializeFromNode` 中初始化 outputVariables
  - [x] SubTask 1.3: 在 `saveConfig` 中保存 outputVariables 到节点属性

- [x] Task 2: 修改 NodeConfig.vue 添加结束节点输出变量编辑器
  - [x] SubTask 2.1: 从 useNodeConfig 解构 outputVariables
  - [x] SubTask 2.2: 在结束节点配置区域添加 InputVariablesEditor 组件（复用）

- [x] Task 3: 修改 executeEndNode 执行器处理输出变量
  - [x] SubTask 3.1: 从 properties 中获取 outputVariables 配置
  - [x] SubTask 3.2: 根据 outputVariables 配置从执行上下文提取对应值
  - [x] SubTask 3.3: 生成结构化的输出数据

# Task Dependencies
- Task 2 depends on Task 1
- Task 3 depends on Task 1
