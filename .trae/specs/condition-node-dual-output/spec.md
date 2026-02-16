# 条件判断节点双输出配置 Spec

## Why
当前条件判断节点 (`condition-logic`) 只有一个默认输出端口，无法根据条件判断结果（true/false）触发不同的后续流程。需要为该节点配置两个独立的输出端口，分别对应 true 和 false 条件结果，以实现更灵活的流程控制。

## What Changes
- 修改 `condition-logic` 节点的 `getDefaultAnchor()` 方法，配置两个输出端口
- 一个输出端口命名为 "true"，对应条件为真时的输出
- 另一个输出端口命名为 "false"，对应条件为假时的输出
- 保留一个输入端口用于接收数据

## Impact
- Affected specs: node-io-enhancement
- Affected code: `src/nodes/logic/index.ts`

## ADDED Requirements

### Requirement: 条件判断节点双输出端口
系统 SHALL 为条件判断节点提供两个独立的输出端口，分别对应 true 和 false 条件结果。

#### Scenario: 条件判断节点端口配置
- **WHEN** 用户创建或查看条件判断节点
- **THEN** 节点应显示一个输入端口（左侧）和两个输出端口（右侧）
- **AND** 两个输出端口应分别标记为 "true" 和 "false"
- **AND** 输出端口应垂直排列，true 端口在上，false 端口在下

#### Scenario: 条件判断节点连接
- **WHEN** 用户从 true 输出端口拖拽连线
- **THEN** 该连线应代表条件为真时的执行路径
- **WHEN** 用户从 false 输出端口拖拽连线
- **THEN** 该连线应代表条件为假时的执行路径

### Requirement: 端口位置计算
系统 SHALL 正确计算双输出端口的位置，确保端口在节点右侧垂直排列。

#### Scenario: 端口位置计算
- **GIVEN** 一个条件判断节点，宽度为 140，高度为 80
- **WHEN** 计算输出端口位置
- **THEN** true 输出端口应位于节点右侧上方
- **AND** false 输出端口应位于节点右侧下方
- **AND** 两个端口应保持适当的垂直间距
