# 结束节点多依赖执行问题修复 Spec

## Why
当结束节点连接了多个上游节点（如条件判断节点的不同分支、开关节点的多个 case），由于依赖检查要求所有上游节点都必须被执行，但实际上只有一条分支会被执行，导致结束节点永远不会被执行，执行日志不打印，工作流也没有输出。

## What Changes
- 修改结束节点的依赖检查逻辑，允许结束节点在任意一个上游节点执行完成后即可执行
- 确保结束节点能够正确收集已执行分支的数据

## Impact
- Affected specs: 工作流执行引擎
- Affected code:
  - `backend/src/modules/workflow/workflow.service.ts`

## ADDED Requirements

### Requirement: 结束节点依赖检查优化
系统应允许结束节点在任意一个上游节点执行完成后即可执行，而非要求所有上游节点都执行完成。

#### Scenario: 结束节点连接条件节点两个分支
- **GIVEN** 结束节点连接了条件节点的 true 分支和 false 分支
- **WHEN** 条件节点执行完成并选择 true 分支
- **THEN** 结束节点应被执行（而非等待 false 分支）

#### Scenario: 结束节点连接开关节点多个 case
- **GIVEN** 结束节点连接了开关节点的 case_0、case_1 和 default 分支
- **WHEN** 开关节点执行完成并匹配 case_0
- **THEN** 结束节点应被执行（而非等待其他分支）

#### Scenario: 结束节点连接延迟节点
- **GIVEN** 结束节点连接了延迟节点
- **WHEN** 延迟节点执行完成
- **THEN** 结束节点应正常执行并打印日志

#### Scenario: 结束节点收集已执行分支数据
- **GIVEN** 结束节点定义了输出变量引用多个上游节点
- **WHEN** 只有部分上游节点被执行
- **THEN** 结束节点应收集已执行节点的数据，未执行节点的引用值为 undefined

## MODIFIED Requirements

### Requirement: checkDependencies 方法
`checkDependencies` 方法应对结束节点采用不同的检查策略。

#### Scenario: 普通节点依赖检查
- **WHEN** 检查非结束节点的依赖时
- **THEN** 要求所有依赖节点都已执行

#### Scenario: 结束节点依赖检查
- **WHEN** 检查结束节点的依赖时
- **THEN** 只要求至少一个依赖节点已执行
