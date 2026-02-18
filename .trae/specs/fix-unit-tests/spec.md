# 修复单元测试 Spec

## Why
当前有 16 个单元测试失败，原因是测试代码与实际实现不匹配。需要根据现有功能重写测试用例，确保测试正确验证实际功能。

## What Changes
- 重写 `tests/asyncTask.test.ts` - 修复 API 不匹配问题
- 重写 `tests/performance.test.ts` - 修复 API 不匹配和节点模型初始化问题
- 重写 `src/nodes/test/PortManagement.test.ts` - 修复节点模型初始化问题

## Impact
- Affected code: 
  - `tests/asyncTask.test.ts`
  - `tests/performance.test.ts`
  - `src/nodes/test/PortManagement.test.ts`

## ADDED Requirements

### Requirement: AsyncTaskRunner 测试与实现匹配
测试 SHALL 正确反映 `AsyncTaskRunner` 的实际 API：
- `run()` 方法返回 `{ success, result?, error? }`，不包含 `attempts` 和 `duration`
- 超时错误消息为中文格式 `任务超时 (Xms)`
- 并行执行方法名为 `runAll()` 而非 `runParallel()`
- 不存在 `createTask()` 方法
- 不存在 `runAsyncTask()` 辅助函数

### Requirement: PerformanceMonitor 测试与实现匹配
测试 SHALL 正确反映 `PerformanceMonitor` 的实际 API：
- 不存在 `addMetric()` 方法
- 使用 `startOperation()` / `endOperation()` 记录操作
- 使用 `recordNodeExecution()` 记录节点执行

### Requirement: 节点模型测试正确初始化
节点模型测试 SHALL 正确初始化 LogicFlow 节点：
- 需要提供完整的节点数据结构
- 需要模拟 graphModel 上下文
- 或使用独立的单元测试方式

## MODIFIED Requirements

### Requirement: 测试用例结构
测试用例 SHALL 遵循以下原则：
- 测试实际存在的 API 和功能
- 不测试不存在的方法或属性
- 正确模拟依赖项
