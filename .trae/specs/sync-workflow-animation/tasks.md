# Tasks

- [x] Task 1: 后端扩展 ExecutionProgressDto
  - [x] 在 `execution-progress.dto.ts` 中添加 `previousNodeId` 字段
  - [x] 在 `src/types/api/index.ts` 中同步更新前端类型定义

- [x] Task 2: 后端记录并返回 previousNodeId
  - [x] 在 `workflow.service.ts` 的执行逻辑中维护 `previousNodeId` 状态
  - [x] 在 `updateProgress` 函数中更新 `previousNodeId`
  - [x] 在 `workflow-execution.service.ts` 的 `getProgress` 方法中返回 `previousNodeId`
  - [x] 数据库表 `WorkflowExecution` 添加 `previousNodeId` 字段

- [x] Task 3: 前端简化动画同步逻辑
  - [x] 修改 `useFlowExecutor.ts` 使用后端返回的 `previousNodeId`
  - [x] 移除推断 `previousNodeId` 的复杂逻辑
  - [x] 简化 `pollExecutionStatus` 中的动画控制代码

- [x] Task 4: 测试验证
  - [x] 后端单元测试：验证 `getProgress` 返回正确的 `previousNodeId`
  - [x] 前端测试：验证动画正确显示执行路径

# Task Dependencies
- Task 2 依赖 Task 1（类型定义需要先更新）
- Task 3 依赖 Task 1 和 Task 2（前端需要后端返回新字段）
- Task 4 依赖 Task 1、Task 2、Task 3（测试需要完整功能）
