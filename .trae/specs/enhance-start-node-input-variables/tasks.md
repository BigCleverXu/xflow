# Tasks

- [x] Task 1: 扩展数据类型定义
  - [x] SubTask 1.1: 在 `src/types/model/node.ts` 中添加 FILE 类型到 DataType 枚举
  - [x] SubTask 1.2: 创建 InputVariable 接口定义，包含 id、name、type、required、children 字段

- [x] Task 2: 更新开始节点模型
  - [x] SubTask 2.1: 修改 `StartNodeModel.ts` 的 getDefaultProperties 方法，将 data 字段替换为 inputVariables 数组
  - [x] SubTask 2.2: 更新 initNodeData 方法以支持新的 inputVariables 结构

- [x] Task 3: 创建输入变量配置组件
  - [x] SubTask 3.1: 创建 `InputVariableItem.vue` 组件，用于显示单个变量项（名称、类型选择、必填复选框、删除按钮）
  - [x] SubTask 3.2: 创建 `InputVariablesEditor.vue` 组件，管理变量列表和添加按钮
  - [x] SubTask 3.3: 实现对象类型的子属性递归配置功能

- [x] Task 4: 集成到节点配置面板
  - [x] SubTask 4.1: 修改 `NodeConfig.vue`，为开始节点类型显示 InputVariablesEditor 组件
  - [x] SubTask 4.2: 更新保存逻辑，正确处理 inputVariables 数据
  - [x] SubTask 4.3: 移除开始节点的原有 data textarea 配置项

- [x] Task 5: UI 样式优化
  - [x] SubTask 5.1: 实现变量项的层级缩进显示
  - [x] SubTask 5.2: 添加必填变量的红色星号标识
  - [x] SubTask 5.3: 确保与现有 UI 设计规范一致

# Task Dependencies
- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 1]
- [Task 4] depends on [Task 2, Task 3]
- [Task 5] depends on [Task 3, Task 4]
