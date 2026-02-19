# 修复开关节点条件不生效问题 Spec

## Why
开关节点执行时，条件判断结果没有正确应用到流程分支选择上，导致所有情况都输出到默认节点。原因是流程执行器 (`useFlowExecutor.ts`) 只处理了 `condition-logic` 节点的分支选择，缺少 `switch-logic` 节点的分支选择逻辑。

## What Changes
- 在 `useFlowExecutor.ts` 中添加 `switch-logic` 节点的分支选择逻辑
- 根据 `matchedIndex` 选择对应的输出端口边

## Impact
- Affected specs: 流程执行器
- Affected code: `src/composables/useFlowExecutor.ts`

## ADDED Requirements

### Requirement: 开关节点分支选择
系统 SHALL 在流程执行时根据开关节点的条件匹配结果选择正确的输出分支。

#### Scenario: 条件匹配成功
- **WHEN** 开关节点执行后 `matchedIndex >= 0`
- **THEN** 流程执行器选择 `_output_{matchedIndex}` 对应的边执行

#### Scenario: 无匹配条件
- **WHEN** 开关节点执行后 `matchedIndex = -1`
- **THEN** 流程执行器选择 `_output_default` 对应的边执行

#### Scenario: 无默认输出
- **WHEN** 开关节点执行后无匹配且未启用默认输出
- **THEN** 流程执行器不执行任何后续边

## MODIFIED Requirements

### Requirement: 流程执行器分支选择
流程执行器 SHALL 支持多种分支节点的分支选择逻辑。

**原有实现**：
- 仅支持 `condition-logic` 节点的 true/false 分支

**修改后**：
- 支持 `condition-logic` 节点的 true/false 分支
- 支持 `switch-logic` 节点的多路分支选择
