# Tasks
- [x] Task 1: 优化布尔类型默认值和选项
  - [x] SubTask 1.1: 在 `ValueSourceSelector.vue` 中，当切换到固定值且类型为布尔时，自动设置默认值为 `true`
  - [x] SubTask 1.2: 移除布尔类型下拉选项中的"请选择"选项（`__none__`）
- [x] Task 2: 运算符切换时清空目标值
  - [x] SubTask 2.1: 在 `ConditionRuleEditor.vue` 中，运算符切换时清空目标值相关字段
  - [x] SubTask 2.2: 在 `SwitchRuleEditor.vue` 中，运算符切换时清空目标值相关字段（包括普通规则和条件组内规则）
- [x] Task 3: 运算符选项改为纯中文显示
  - [x] SubTask 3.1: 在 `ConditionRuleEditor.vue` 中修改 `operatorOptions`，移除符号显示
  - [x] SubTask 3.2: 在 `SwitchRuleEditor.vue` 中修改 `operatorOptions`，移除符号显示
- [x] Task 4: 验证和测试
  - [x] SubTask 4.1: 运行现有测试确保功能正常
  - [x] SubTask 4.2: 手动验证布尔类型选择行为

# Task Dependencies
- Task 1, 2, 3 相互独立，可并行执行
- Task 4 依赖 Task 1, 2, 3 完成
