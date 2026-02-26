# Tasks

- [x] Task 1: 修改 SwitchConditionGroup 类型定义
  - [x] SubTask 1.1: 移除 `SwitchConditionGroup` 接口中的 `groups` 字段
  - [x] SubTask 1.2: 添加顶层规则逻辑关系类型定义 `SwitchRulesConfig`

- [x] Task 2: 更新 SwitchRuleEditor.vue 组件
  - [x] SubTask 2.1: 移除 `addSubGroup` 函数及相关嵌套条件组逻辑
  - [x] SubTask 2.2: 移除 `canAddSubGroup`、`getGroupDepth` 等嵌套深度相关函数
  - [x] SubTask 2.3: 移除条件组内添加子条件组的 UI 按钮/选项
  - [x] SubTask 2.4: 添加顶层规则项之间的逻辑关系选择器 UI
  - [x] SubTask 2.5: 更新条件组内部 UI，确保只显示添加条件的选项

- [x] Task 3: 更新执行逻辑
  - [x] SubTask 3.1: 修改 `evaluateConditionGroup` 函数，移除递归处理子条件组的逻辑
  - [x] SubTask 3.2: 修改 `executeSwitchNode` 函数，支持顶层规则项的逻辑关系
  - [x] SubTask 3.3: 确保条件解析顺序正确：独立条件和条件组按顺序评估

- [x] Task 4: 更新测试用例
  - [x] SubTask 4.1: 移除嵌套条件组的测试用例
  - [x] SubTask 4.2: 添加条件组之间逻辑关系的测试用例
  - [x] SubTask 4.3: 添加混合条件和条件组的测试用例

- [x] Task 5: 更新文档和用户指南
  - [x] SubTask 5.1: 更新 `nodeUsageGuides.ts` 中的开关节点使用说明
  - [x] SubTask 5.2: 更新 `docs/nodes/logic-nodes.md` 相关文档

# Task Dependencies
- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 1]
- [Task 4] depends on [Task 1, Task 2, Task 3]
- [Task 5] depends on [Task 1, Task 2, Task 3]
