# Tasks

## Task 1: 修改 useFlowAnimation.ts 支持批量启动边动画
- [x] Task 1.1: 在 useFlowAnimation.ts 中添加 startFlowAnimationsFromSource 方法，支持批量启动同一源节点的所有出边的动画
- [x] Task 1.2: 添加 stopFlowAnimationsForSource 方法，停止指定源节点的所有出边动画

## Task 2: 修改 useFlowExecutor.ts 替换单一边动画管理为多条边动画管理
- [x] Task 2.1: 将 currentFlowingEdgeId 从 string | null 改为 Set<string> 类型的 currentFlowingEdgeIds
- [x] Task 2.2: 更新 executeFlow 方法中的动画启动逻辑，使用批量启动方法
- [x] Task 2.3: 更新 pollExecutionStatus 方法中的动画切换逻辑
- [x] Task 2.4: 更新 clearAllAnimations 和 stopExecution 中的清理逻辑

## Task 3: 验证修复效果
- [x] Task 3.1: 检查代码是否能正确编译
- [x] Task 3.2: 验证多节点连接场景下所有连接线动画能同时显示
