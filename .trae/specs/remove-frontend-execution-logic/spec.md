# 移除前端执行逻辑 Spec

## Why
用户指出工作流执行逻辑现在都在后端，前端应该只负责调用后端API来触发执行和获取执行状态。需要检查并删除前端中可能保留的旧执行逻辑代码。

## What Changes
- 检查 `useFlowExecutor.ts` composable - 确认已完全使用后端API（已确认符合要求）
- 检查并简化 `execution.ts` store - 移除不需要的前端执行追踪功能

## Impact
- Affected specs: 工作流执行相关功能
- Affected code: `src/stores/execution.ts`, `src/composables/useFlowExecutor.ts`

## ADDED Requirements
### Requirement: 前端仅调用后端执行API
前端执行器 SHALL 仅通过后端API执行工作流，不包含任何前端执行逻辑。

#### Scenario: 执行工作流
- **WHEN** 用户点击执行按钮
- **THEN** 前端调用后端API创建并启动执行，通过轮询获取执行进度

## MODIFIED Requirements
### Requirement: 简化执行Store
移除执行store中不需要的前端执行追踪功能，包括：
- recordExecution - 记录执行路径功能（后端返回执行进度）
- pauseExecution - 暂停执行功能（应由后端控制）
- startExecutionFromBreakpoint - 从断点开始执行功能
- breakpoint - 断点功能（前端不应控制断点）
- nodeDependencies - 节点依赖关系功能
- outputCache - 节点输出缓存功能

保留必要的状态管理：
- isRunning - 执行状态
- currentNodeId - 当前执行节点
- error - 错误信息

## REMOVED Requirements
### Requirement: 移除前端断点调试功能
**Reason**: 执行逻辑已移至后端，前端不需要维护断点功能
**Migration**: 用户如需调试应使用后端调试功能
