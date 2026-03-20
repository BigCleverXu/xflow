# Tasks

- [x] Task 1: 在 ConditionRuleEditor.vue 中导入 UpstreamNodeSelector 组件
  - [x] SubTask 1.1: 添加 UpstreamNodeSelector 到 import 语句
  - [x] SubTask 1.2: 添加 UpstreamNode 类型导入（如果需要）

- [x] Task 2: 移除 ConditionRuleEditor.vue 中重复的内联实现
  - [x] SubTask 2.1: 移除 getSourceCurrentOptions 计算属性
  - [x] SubTask 2.2: 移除 handleSourceOptionClick 函数
  - [x] SubTask 2.3: 移除 handleSourceGoBack 函数
  - [x] SubTask 2.4: 移除 sourceActivePath ref
  - [x] SubTask 2.5: 移除 sourcePopoverOpen ref（替换为 sourcePopoverOpenForRule）

- [x] Task 3: 使用 UpstreamNodeSelector 组件替换模板中的内联实现
  - [x] SubTask 3.1: 替换源属性选择 Popover 为 UpstreamNodeSelector 组件
  - [x] SubTask 3.2: 添加 handleSourceSelect 事件处理函数
  - [x] SubTask 3.3: 验证组件 props 传递正确（open, upstreamNodes）
  - [x] SubTask 3.4: 验证事件 emit 正确（update:open, select）

- [x] Task 4: 验证功能完整性
  - [x] SubTask 4.1: 运行 pnpm run typecheck 确保类型正确
  - [x] SubTask 4.2: 运行 pnpm run lint 确保代码规范

# Task Dependencies
- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 2]
- [Task 4] depends on [Task 3]
