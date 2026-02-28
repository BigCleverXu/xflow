# Tasks
- [x] Task 1: 在 ConditionRuleEditor.vue 中实现布尔类型运算符过滤
  - [x] SubTask 1.1: 创建 `getFilteredOperatorOptions` 函数，根据 `sourceDataType` 过滤运算符
  - [x] SubTask 1.2: 在模板中使用过滤后的运算符选项
  - [x] SubTask 1.3: 当源属性变化时，检查当前运算符是否在新的选项中，若不在则重置为默认值
- [x] Task 2: 在 SwitchRuleEditor.vue 中实现布尔类型运算符过滤
  - [x] SubTask 2.1: 创建 `getFilteredOperatorOptions` 函数，根据 `sourceDataType` 过滤运算符
  - [x] SubTask 2.2: 在普通规则模板中使用过滤后的运算符选项
  - [x] SubTask 2.3: 在条件组内规则模板中使用过滤后的运算符选项
  - [x] SubTask 2.4: 当源属性变化时，检查当前运算符是否在新的选项中，若不在则重置为默认值
- [x] Task 3: 验证和测试
  - [x] SubTask 3.1: 运行现有测试确保功能正常
  - [x] SubTask 3.2: 手动验证布尔类型运算符选项过滤行为
  - [x] SubTask 3.3: 手动验证为空/不为空运算符清空目标值行为

# Task Dependencies
- Task 1 和 Task 2 相互独立，可并行执行
- Task 3 依赖 Task 1 和 Task 2 完成
