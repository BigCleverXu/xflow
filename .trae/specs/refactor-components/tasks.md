# Tasks

- [x] Task 1: 创建配置和数据文件
  - [x] SubTask 1.1: 创建 `src/config/nodeConfigSchemas.ts`，提取所有节点配置 Schema
  - [x] SubTask 1.2: 创建 `src/config/nodeUsageGuides.ts`，提取所有节点使用指南
  - [x] SubTask 1.3: 创建 `src/config/nodeConstants.ts`，提取节点图标映射、标签映射等常量

- [x] Task 2: 创建工具函数模块
  - [x] SubTask 2.1: 创建 `src/utils/flowUtils.ts`，提取受保护节点检查、边验证等工具函数
  - [x] SubTask 2.2: 创建 `src/utils/nodeUtils.ts`，提取节点文本获取、数据类型标签等工具函数

- [x] Task 3: 创建 FlowEditor 相关 composables
  - [x] SubTask 3.1: 创建 `src/composables/useLogicFlow.ts`，封装 LogicFlow 初始化、事件绑定和销毁逻辑
  - [x] SubTask 3.2: 创建 `src/composables/useNodeLibrary.ts`，封装节点库分类、搜索过滤、图标/标签/颜色映射逻辑
  - [x] SubTask 3.3: 创建 `src/composables/useFlowActions.ts`，封装工具栏操作（保存、加载、清空、运行、缩放、删除、复制等）

- [x] Task 4: 创建 NodeConfig 相关 composables
  - [x] SubTask 4.1: 创建 `src/composables/useNodeValidation.ts`，封装节点名称验证、属性验证、类型警告逻辑
  - [x] SubTask 4.2: 创建 `src/composables/useNodeConfig.ts`，封装节点配置状态管理、前置节点获取、配置保存逻辑

- [x] Task 5: 重构 FlowEditor.vue 组件
  - [x] SubTask 5.1: 引入 useLogicFlow、useNodeLibrary、useFlowActions composables
  - [x] SubTask 5.2: 移除内联的业务逻辑代码，使用 composable 返回的方法和状态
  - [x] SubTask 5.3: 简化模板代码，保持 UI 渲染逻辑清晰
  - [x] SubTask 5.4: 确保所有原有功能正常工作

- [x] Task 6: 重构 NodeConfig.vue 组件
  - [x] SubTask 6.1: 引入 useNodeValidation、useNodeConfig composables
  - [x] SubTask 6.2: 引入 nodeConfigSchemas 和 nodeUsageGuides 配置文件
  - [x] SubTask 6.3: 移除内联的配置 Schema 和使用指南代码
  - [x] SubTask 6.4: 简化验证逻辑，使用 composable 提供的方法
  - [x] SubTask 6.5: 确保所有原有功能正常工作

- [x] Task 7: 运行测试验证
  - [x] SubTask 7.1: 运行 `pnpm lint` 确保无类型错误
  - [x] SubTask 7.2: 运行 `pnpm test` 确保所有单元测试通过
  - [x] SubTask 7.3: 手动测试 FlowEditor 和 NodeConfig 的所有功能

# Task Dependencies
- [Task 3] depends on [Task 1, Task 2]
- [Task 4] depends on [Task 1, Task 2]
- [Task 5] depends on [Task 3]
- [Task 6] depends on [Task 4]
- [Task 7] depends on [Task 5, Task 6]
