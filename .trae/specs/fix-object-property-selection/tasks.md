# Tasks

- [x] Task 1: 修复 ValueSourceSelector.vue 级联选择器逻辑
  - [x] SubTask 1.1: 分析当前 handleOptionClick 和 selectOption 函数逻辑
  - [x] SubTask 1.2: 确保点击选项名称调用 selectOption（无论是否有子属性）
  - [x] SubTask 1.3: 确保展开按钮正确调用 handleOptionClick 展开子属性
  - [x] SubTask 1.4: 测试选择对象类型属性功能

- [x] Task 2: 修复 OutputVariableItem.vue 级联选择器逻辑
  - [x] SubTask 2.1: 修复对象类型变量模板中的级联选择器（第一处）
  - [x] SubTask 2.2: 修复非对象类型变量模板中的级联选择器（第二处）
  - [x] SubTask 2.3: 测试选择对象类型属性功能

- [x] Task 3: 检查并修复其他使用级联选择器的组件
  - [x] SubTask 3.1: 检查 ConditionRuleEditor.vue 是否有相同问题 - 已修复
  - [x] SubTask 3.2: 检查 SwitchRuleEditor.vue 是否有相同问题 - 已修复
  - [x] SubTask 3.3: 检查 UrlFieldSelector.vue 是否有相同问题 - 已修复

- [x] Task 4: 添加测试用例
  - [x] SubTask 4.1: 为 ValueSourceSelector 添加选择对象类型属性的测试
  - [x] SubTask 4.2: 为 OutputVariableItem 添加选择对象类型属性的测试
  - [x] SubTask 4.3: 验证底层节点选择功能不受影响

- [x] Task 5: 运行测试和验证
  - [x] SubTask 5.1: 运行 `pnpm run lint` 检查代码规范
  - [x] SubTask 5.2: 运行 `pnpm run test` 执行单元测试
  - [x] SubTask 5.3: 手动测试所有修复的组件功能

# Task Dependencies
- [Task 4] depends on [Task 1, Task 2, Task 3]
- [Task 5] depends on [Task 1, Task 2, Task 3, Task 4]
