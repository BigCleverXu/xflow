# Tasks

- [x] Task 1: 更新前端类型定义

  - [x] SubTask 1.1: 在 `src/types/api/index.ts` 中更新 `VersionStatus` 类型，添加 `'history'` 状态

- [x] Task 2: 更新前端版本状态映射

  - [x] SubTask 2.1: 在 `src/views/WorkflowEditor.vue` 中更新 `versionStatusMap`，添加 `history` 状态映射
  - [x] SubTask 2.2: 更新 `variant` 类型定义以支持 `outline` 变体

- [x] Task 3: 验证修复
  - [x] SubTask 3.1: 检查其他可能使用版本状态的组件
  - [x] SubTask 3.2: 确认前端正确显示历史状态

# Task Dependencies

- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 1, Task 2]
