# 开关节点与条件节点执行日志标记增强 Spec

## Why
当前开关节点执行后，日志中只显示匹配的索引和标签，但用户查看执行日志时，无法直观地看出是通过了哪个具体条件或条件组。条件节点也存在类似问题，用户无法快速判断是通过了 true 还是 false 连接点。需要增强日志输出，在执行日志中明确标记出实际通过的路径。

## What Changes
- 修改开关节点执行器，在日志中明确显示匹配的条件/条件组名称
- 修改条件节点执行器，在日志中明确显示是通过 true 还是 false 连接点
- 在节点输出数据中添加连接点标识字段，供下游节点使用

## Impact
- Affected specs: 开关节点(switch-logic)和条件节点(condition-logic)的执行日志能力
- Affected code:
  - `src/nodes/executors/index.ts` - executeSwitchNode 和 executeConditionNode 执行逻辑

## ADDED Requirements

### Requirement: 开关节点匹配路径标记
系统 SHALL 在开关节点执行日志中明确显示匹配的条件或条件组名称。

#### Scenario: 开关节点匹配单个条件
- **GIVEN** 开关节点配置了条件 "msg.payload == 'test'"
- **WHEN** 执行开关节点，条件匹配
- **THEN** 日志中显示类似 "匹配条件: payload == 'test'" 的信息

#### Scenario: 开关节点匹配条件组
- **GIVEN** 开关节点配置了条件组 "组1"
- **WHEN** 执行开关节点，条件组匹配
- **THEN** 日志中显示类似 "匹配条件组: 组1" 的信息

#### Scenario: 开关节点无匹配
- **WHEN** 执行开关节点，没有条件匹配
- **THEN** 日志中显示 "无匹配条件，使用默认输出"

### Requirement: 条件节点连接点标记
系统 SHALL 在条件节点执行日志中明确显示是通过 true 还是 false 连接点。

#### Scenario: 条件结果为 true
- **GIVEN** 条件节点条件结果为 true
- **WHEN** 执行条件节点
- **THEN** 日志中显示类似 "结果: true，输出到 true 端口" 的信息

#### Scenario: 条件结果为 false
- **GIVEN** 条件节点条件结果为 false
- **WHEN** 执行条件节点
- **THEN** 日志中显示类似 "结果: false，输出到 false 端口" 的信息

### Requirement: 节点输出数据增强
系统 SHALL 在开关节点和条件节点的输出数据中添加连接点标识字段。

#### Scenario: 开关节点输出数据
- **WHEN** 开关节点执行完成
- **THEN** 输出数据中包含 `matchedPath` 字段，值为匹配的规则/条件组名称

#### Scenario: 条件节点输出数据
- **WHEN** 条件节点执行完成
- **THEN** 输出数据中包含 `outputPort` 字段，值为 'true' 或 'false'

## MODIFIED Requirements

### Requirement: 开关节点执行日志格式
**修改前：**
```
开关节点 xxx: 执行成功 (10ms) | 逻辑: OR | 匹配: 条件1 | 索引: 0 | 入参类型: string
```

**修改后：**
```
开关节点 xxx: 执行成功 (10ms) | 逻辑: OR | 匹配: [条件1] | 索引: 0 | 入参类型: string
```

### Requirement: 条件节点执行日志格式
**修改前：**
```
条件判断节点 xxx: 执行成功 (5ms) | 条件: "msg.payload > 10" | 结果: true
```

**修改后：**
```
条件判断节点 xxx: 执行成功 (5ms) | 条件: "msg.payload > 10" | 结果: true | 输出端口: true
```
