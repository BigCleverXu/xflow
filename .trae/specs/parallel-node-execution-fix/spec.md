# 并行节点执行顺序控制修复规范

## Why
当前工作流执行器在处理有多个并行前驱节点的节点时，使用 `some` 逻辑（只需一个前驱完成即可执行），导致执行顺序混乱，节点可能漏执行。例如当一个延迟节点有多个 HTTP 请求节点作为前驱时，可能在一个请求完成后就触发执行，而不是等待所有请求完成。

## What Changes
- 修改 `checkNodeDependencies` 函数，统一使用 `every` 逻辑（需要所有前驱节点都完成才执行）
- 移除对 `end-node` 和 `delay-node` 的特殊 `some` 处理
- 确保并行分支合并场景下，所有前驱节点都执行完毕后再执行当前节点

## Impact
- Affected specs: 无
- Affected code:
  - `src/modules/workflow/executors/utils/workflow-execution-helpers.ts`

## ADDED Requirements

### Requirement: 并行节点依赖检查
系统应确保当一个节点有多个并行前驱节点时，必须等待所有前驱节点执行完毕后才执行该节点。

#### Scenario: 延迟节点多前驱依赖
- **GIVEN** 延迟节点 D 有两个前驱节点 A 和 B（A 和 B 并行执行）
- **WHEN** 节点 A 执行完成但节点 B 尚未完成
- **THEN** 延迟节点 D 不应执行
- **WHEN** 节点 A 和节点 B 都执行完成
- **THEN** 延迟节点 D 才开始执行

#### Scenario: 结束节点多前驱依赖
- **GIVEN** 结束节点 E 有两个前驱节点 C 和 D（C 和 D 并行执行）
- **WHEN** 节点 C 执行完成但节点 D 尚未完成
- **THEN** 结束节点 E 不应结束
- **WHEN** 节点 C 和节点 D 都执行完成
- **THEN** 结束节点 E 才结束工作流

## MODIFIED Requirements

### Requirement: 节点依赖检查逻辑
**Original**: `end-node` 和 `delay-node` 使用 `some` 逻辑（只需一个前驱完成）
**Modified**: 所有节点类型统一使用 `every` 逻辑（需要所有前驱完成）

#### Scenario: 单前驱节点
- **GIVEN** 节点 A 是节点 B 的唯一前驱
- **WHEN** 节点 A 执行完成
- **THEN** 节点 B 可以执行

#### Scenario: 多前驱节点（并行）
- **GIVEN** 节点 A、B 是节点 C 的前驱（A 和 B 并行执行）
- **WHEN** 只有节点 A 完成
- **THEN** 节点 C 等待
- **WHEN** 节点 A 和节点 B 都完成
- **THEN** 节点 C 执行

## REMOVED Requirements
无

## 技术约束
1. 保持向后兼容，不破坏单前驱节点的执行逻辑
2. 确保所有现有测试通过
3. 遵循 NestJS 最佳实践
