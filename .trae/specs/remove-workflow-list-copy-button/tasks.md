# Tasks

- [x] Task 1: 从 WorkflowList.vue 移除复制按钮及相关代码
  - [x] SubTask 1.1: 删除复制按钮的 DOM 元素（第105-107行）
  - [x] SubTask 1.2: 删除 `Copy` 图标导入（第150行）
  - [x] SubTask 1.3: 删除 `copyingWorkflowId` 状态变量（第180行）
  - [x] SubTask 1.4: 删除 `handleCopy` 函数（第282-297行）

- [x] Task 2: 更新相关测试文件
  - [x] SubTask 2.1: 检查并更新 WorkflowList.test.ts（如果存在）- 测试文件中无复制功能相关测试，无需更新

- [x] Task 3: 验证功能正常
  - [x] SubTask 3.1: 运行 lint 检查
  - [x] SubTask 3.2: 运行测试验证

# Task Dependencies

- Task 2 依赖 Task 1
- Task 3 依赖 Task 1 和 Task 2
