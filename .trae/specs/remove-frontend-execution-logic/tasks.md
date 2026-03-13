# Tasks

- [x] Task 1: 检查useFlowExecutor.ts执行逻辑
  - [x] 验证useFlowExecutor.ts是否完全使用后端API执行
- [x] Task 2: 简化execution.ts store
  - [x] 移除recordExecution方法
  - [x] 移除pauseExecution方法
  - [x] 移除startExecutionFromBreakpoint方法
  - [x] 移除breakpoint相关功能
  - [x] 移除nodeDependencies相关功能
  - [x] 移除outputCache相关功能
  - [x] 保留必要的状态管理（isRunning, currentNodeId, error等）

# Task Dependencies
- Task 2 依赖 Task 1 的验证结果
