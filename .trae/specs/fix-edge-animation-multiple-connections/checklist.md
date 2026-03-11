# Checklist

- [x] useFlowAnimation.ts 添加了 startFlowAnimationsFromSource 方法
- [x] useFlowAnimation.ts 添加了 stopFlowAnimationsForSource 方法
- [x] useFlowExecutor.ts 中的 currentFlowingEdgeId 改为 currentFlowingEdgeIds (Set<string>)
- [x] executeFlow 方法正确使用批量启动边动画
- [x] pollExecutionStatus 方法正确管理多条边的动画切换
- [x] 清理方法正确处理多条边的动画停止
- [x] 代码通过类型检查
