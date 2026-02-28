# 条件判断节点显示优化 Spec

## Why
当前条件判断节点只显示"条件数量"和True/False标签，用户无法直观看到具体的条件规则内容。需要优化为显示对比的条件表达式。

## What Changes
- 移除"条件数量"显示
- 移除True/False标签显示
- 显示具体的条件表达式（如 `节点名.字段 > 100`）

## Impact
- Affected specs: 节点视图显示
- Affected code: `src/nodes/logic/views.ts` (ConditionLogicNodeView)

## ADDED Requirements

### Requirement: 条件判断节点显示条件表达式
系统应在条件判断节点内容区域显示具体的条件表达式。

#### Scenario: 显示单条条件规则
- **WHEN** 用户配置了一条条件规则
- **THEN** 节点应显示条件表达式（如 `节点名.字段 > 100`）

#### Scenario: 显示多条条件规则
- **WHEN** 用户配置了多条条件规则
- **THEN** 节点应显示所有条件表达式，并用逻辑关系（且/或）连接
- 最多显示3条，超过显示 `+N`

#### Scenario: 无条件规则时显示提示
- **WHEN** 用户未配置条件规则
- **THEN** 节点内容区域应显示"点击配置条件规则"提示

### Requirement: 条件表达式格式
条件表达式应显示为可读格式。

#### Scenario: 节点属性对比固定值
- **WHEN** 条件为节点属性对比固定值
- **THEN** 显示格式为 `节点名.字段 操作符 固定值`（如 `获取数据.status == 200`）

#### Scenario: 节点属性对比节点属性
- **WHEN** 条件为节点属性对比节点属性
- **THEN** 显示格式为 `节点名.字段 操作符 节点名.字段`

## MODIFIED Requirements
无

## REMOVED Requirements
无
