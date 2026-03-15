# Tasks

- [x] Task 1: 增强 UpstreamNodeSelector 组件支持 allowedDataTypes 过滤
  - [x] SubTask 1.1: 在 UpstreamNodeSelector.vue 中添加 allowedDataTypes 可选属性
  - [x] SubTask 1.2: 在 buildCascaderOptions 调用时传入 allowedDataTypes 参数
  - [x] SubTask 1.3: 更新组件 Props 接口定义

- [x] Task 2: 重构 ValueSourceSelector 使用 UpstreamNodeSelector 组件
  - [x] SubTask 2.1: 移除 ValueSourceSelector.vue 中重复的 currentLevelOptions 计算属性
  - [x] SubTask 2.2: 移除 ValueSourceSelector.vue 中重复的 variableCurrentLevelOptions 计算属性
  - [x] SubTask 2.3: 移除 ValueSourceSelector.vue 中重复的 selectOption、handleOptionClick、goBack 函数
  - [x] SubTask 2.4: 移除 ValueSourceSelector.vue 中重复的 goBackVariable、handleVariableOptionClick 函数
  - [x] SubTask 2.5: 将节点属性选择的 Popover 模板替换为 UpstreamNodeSelector 组件
  - [x] SubTask 2.6: 将变量插入的 Popover 模板替换为 UpstreamNodeSelector 组件
  - [x] SubTask 2.7: 更新组件导入语句

- [x] Task 3: 统一辅助函数使用
  - [x] SubTask 3.1: 移除 ValueSourceSelector.vue 中的 getTypeLabel 函数
  - [x] SubTask 3.2: 移除 ValueSourceSelector.vue 中的 getTypeLabelClass 函数
  - [x] SubTask 3.3: 从 @/utils/dataTypeHelpers 导入 getTypeLabel 和 getTypeColor
  - [x] SubTask 3.4: 更新模板中对这些函数的调用

- [x] Task 4: 验证功能完整性
  - [x] SubTask 4.1: 运行 pnpm run typecheck 确保类型正确
  - [x] SubTask 4.2: 运行 pnpm run lint 确保代码规范

# Task Dependencies
- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 2]
- [Task 4] depends on [Task 3]
