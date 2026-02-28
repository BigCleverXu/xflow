# Tasks

- [x] Task 1: 修复HeadersEditor组件的重复Key警告UI显示
  - [x] SubTask 1.1: 在HeadersEditor.vue中添加"键名重复"文字警告显示
  - [x] SubTask 1.2: 验证警告UI正确显示

- [x] Task 2: 修复hasDuplicateHeaders检测逻辑
  - [x] SubTask 2.1: 在useNodeConfig.ts中修改hasDuplicateHeaders，使其检查headers数组格式
  - [x] SubTask 2.2: 确保检测逻辑与BodyParamsEditor保持一致

- [x] Task 3: 验证保存按钮禁用功能
  - [x] SubTask 3.1: 测试当请求头重复时保存按钮被正确禁用

# Task Dependencies
- Task 1 不依赖于其他任务
- Task 2 依赖于Task 1（需要确认HeadersEditor的数据格式）
- Task 3 依赖于Task 2（需要确保检测逻辑正确后才能验证禁用功能）
