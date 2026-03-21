# Tasks

- [x] Task 1: 创建 Pagination.vue 分页组件
  - [x] SubTask 1.1: 创建 src/components/ui/pagination/ 目录结构
  - [x] SubTask 1.2: 实现 Pagination 组件主体结构和 Props
  - [x] SubTask 1.3: 实现页码显示逻辑（包含省略号处理）
  - [x] SubTask 1.4: 实现上一页/下一页导航按钮
  - [x] SubTask 1.5: 实现页码大小选择器
  - [x] SubTask 1.6: 实现事件回调（page-change, pagesize-change）

- [x] Task 2: 在 ExecutionList.vue 中使用新组件
  - [x] SubTask 2.1: 移除内联的分页 UI 代码
  - [x] SubTask 2.2: 引入并使用 Pagination 组件

- [x] Task 3: 在 WorkflowList.vue 中使用新组件
  - [x] SubTask 3.1: 移除内联的分页 UI 代码
  - [x] SubTask 3.2: 引入并使用 Pagination 组件

- [x] Task 4: 验证和测试
  - [x] SubTask 4.1: 运行 lint 检查代码规范
  - [x] SubTask 4.2: 运行类型检查确保类型正确
  - [x] SubTask 4.3: 验证分页组件功能正常

# Task Dependencies
- Task 2 depends on Task 1
- Task 3 depends on Task 1
- Task 4 depends on Task 2 and Task 3
