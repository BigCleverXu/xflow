# 条件规则逻辑关系配置 Spec

## Why
当前条件判断节点的多条件规则之间只支持"且"(AND)逻辑关系，无法配置"或"(OR)逻辑关系。这限制了用户表达复杂条件判断的能力，例如"满足条件A或满足条件B"的场景无法实现。

## What Changes
- 新增 `logicRelation` 字段到条件规则数据结构，支持 AND/OR 逻辑关系配置
- 实现条件规则逻辑关系的可视化配置界面
- 修改后端执行器支持 AND/OR 组合条件的解析和计算
- 提供清晰的逻辑关系展示和用户引导

## Impact
- Affected specs: condition-rule-config
- Affected code:
  - `src/types/model/node.ts` - 新增 `LogicRelation` 枚举和更新 `ConditionRule` 类型
  - `src/components/ConditionRuleEditor.vue` - 新增逻辑关系配置 UI
  - `src/nodes/executors/index.ts` - 更新条件评估逻辑支持 AND/OR
  - `src/nodes/logic/index.ts` - 更新默认属性

## ADDED Requirements

### Requirement: 逻辑关系数据结构
系统 SHALL 提供逻辑关系类型，用于配置多条件规则之间的逻辑连接。

#### Scenario: 逻辑关系枚举定义
- **WHEN** 系统定义逻辑关系类型时
- **THEN** 系统 SHALL 提供以下选项：
  - `AND`: 且关系，所有条件都必须满足
  - `OR`: 或关系，任一条件满足即可

#### Scenario: 条件规则扩展
- **WHEN** 系统存储条件规则时
- **THEN** 每条规则 SHALL 可选包含 `logicRelation` 字段
- **AND** 该字段 SHALL 表示该规则与前一条规则的逻辑关系
- **AND** 第一条规则的逻辑关系 SHALL 默认为 AND（无实际意义）

### Requirement: 逻辑关系可视化配置
系统 SHALL 提供直观的逻辑关系配置界面。

#### Scenario: 逻辑关系选择器展示
- **WHEN** 用户配置多条条件规则时
- **THEN** 每条规则（除第一条外）SHALL 显示逻辑关系选择器
- **AND** 选择器 SHALL 显示"且"和"或"两个选项
- **AND** 默认值 SHALL 为"且"

#### Scenario: 逻辑关系可视化展示
- **WHEN** 用户查看已配置的条件规则时
- **THEN** 系统 SHALL 在规则之间清晰显示逻辑连接词
- **AND** "且"关系 SHALL 使用绿色标识
- **AND** "或"关系 SHALL 使用蓝色标识
- **AND** 逻辑连接词 SHALL 以醒目的标签形式展示

#### Scenario: 规则排序调整
- **WHEN** 用户拖拽调整规则顺序时
- **THEN** 逻辑关系 SHALL 随规则位置自动调整
- **AND** 第一条规则 SHALL 不显示逻辑关系选择器

### Requirement: 条件计算逻辑
系统 SHALL 正确解析和计算 AND/OR 组合条件。

#### Scenario: 纯 AND 条件计算
- **GIVEN** 规则配置为: `规则1 AND 规则2 AND 规则3`
- **WHEN** 执行条件判断时
- **THEN** 系统 SHALL 返回所有规则结果的 AND 运算结果

#### Scenario: 纯 OR 条件计算
- **GIVEN** 规则配置为: `规则1 OR 规则2 OR 规则3`
- **WHEN** 执行条件判断时
- **THEN** 系统 SHALL 返回所有规则结果的 OR 运算结果

#### Scenario: AND/OR 混合条件计算
- **GIVEN** 规则配置为: `规则1 AND 规则2 OR 规则3`
- **WHEN** 执行条件判断时
- **THEN** 系统 SHALL 按照"左结合"原则计算
- **AND** 计算顺序为: `(规则1 AND 规则2) OR 规则3`

#### Scenario: 复杂混合条件计算
- **GIVEN** 规则配置为: `规则1 OR 规则2 AND 规则3 OR 规则4`
- **WHEN** 执行条件判断时
- **THEN** 系统 SHALL 按照"左结合"原则计算
- **AND** 计算顺序为: `((规则1 OR 规则2) AND 规则3) OR 规则4`

### Requirement: 错误提示和用户引导
系统 SHALL 提供清晰的错误提示和用户引导。

#### Scenario: 无规则提示
- **WHEN** 用户未配置任何条件规则时
- **THEN** 系统 SHALL 显示提示信息"请添加至少一条条件规则"
- **AND** 提示 SHALL 包含添加规则的引导按钮

#### Scenario: 单规则提示
- **WHEN** 用户只配置了一条条件规则时
- **THEN** 系统 SHALL 显示提示信息"可添加更多规则并配置逻辑关系"

#### Scenario: 逻辑关系冲突警告
- **WHEN** 用户配置了复杂的 AND/OR 混合条件时
- **THEN** 系统 SHALL 显示计算顺序提示
- **AND** 提示 SHALL 说明"条件按从左到右顺序计算"

## MODIFIED Requirements

### Requirement: 条件规则数据结构（更新）
系统 SHALL 更新条件规则类型以支持逻辑关系配置。

**变更内容**：
- 新增 `LogicRelation` 枚举类型
- `ConditionRule` 接口新增可选字段 `logicRelation?: LogicRelation`
- 第一条规则的 `logicRelation` 字段 SHALL 被忽略

### Requirement: 条件规则执行器（更新）
系统 SHALL 更新条件执行器以支持 AND/OR 逻辑关系。

**变更内容**：
- `evaluateConditionRule` 函数 SHALL 返回规则结果
- `executeConditionNode` 函数 SHALL 根据 `logicRelation` 字段组合结果
- 支持 AND/OR 混合条件的左结合计算

## REMOVED Requirements

无移除的需求。
