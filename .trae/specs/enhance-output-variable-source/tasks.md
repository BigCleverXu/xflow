# Tasks

- [x] Task 1: 创建 OutputVariableItem.vue 组件
  - [x] SubTask 1.1: 定义组件 Props 接口（variable, depth, upstreamNodes）
  - [x] SubTask 1.2: 实现变量名称、类型、必填属性的基础编辑功能
  - [x] SubTask 1.3: 实现级联选择器，支持选择上游节点输出字段或固定值
  - [x] SubTask 1.4: 实现值来源显示和取消链接功能
  - [x] SubTask 1.5: 实现嵌套对象类型的子属性管理

- [x] Task 2: 创建 OutputVariablesEditor.vue 组件
  - [x] SubTask 2.1: 定义组件 Props 接口（modelValue, lf, nodeId, title, description）
  - [x] SubTask 2.2: 集成 useUpstreamNodes composable 获取上游节点信息
  - [x] SubTask 2.3: 实现变量列表的增删改功能
  - [x] SubTask 2.4: 实现拖拽排序功能

- [x] Task 3: 修改 NodeConfig.vue 集成新组件
  - [x] SubTask 3.1: 导入 OutputVariablesEditor 组件
  - [x] SubTask 3.2: 为结束节点配置区域传递 lf 和 nodeId 属性
  - [x] SubTask 3.3: 替换原有的 InputVariablesEditor 为 OutputVariablesEditor

- [x] Task 4: 验证功能完整性
  - [x] SubTask 4.1: 运行类型检查确保无类型错误
  - [x] SubTask 4.2: 运行 lint 检查确保代码规范

# Task Dependencies

- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 2]
- [Task 4] depends on [Task 3]
