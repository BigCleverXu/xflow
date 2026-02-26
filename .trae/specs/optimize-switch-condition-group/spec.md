# 优化开关节点条件规则配置 Spec

## Why
当前开关节点的条件组支持多层嵌套（最多3层），这增加了配置的复杂性，用户难以理解和维护。通过简化为单层条件组结构，并增加条件组之间的逻辑关系配置，可以提供更直观、更易用的条件配置体验。

## What Changes
- **BREAKING**: 移除条件组的嵌套支持，条件组内部不再允许添加子条件组
- **BREAKING**: 移除 `SwitchConditionGroup` 接口中的 `groups` 字段
- 新增条件组之间的逻辑关系配置（AND/OR）
- 修改条件解析逻辑，优先解析条件组内部的条件

## Impact
- Affected specs: 开关节点(switch-logic)的条件规则配置能力
- Affected code:
  - `src/types/model/node.ts` - SwitchConditionGroup 接口定义
  - `src/components/SwitchRuleEditor.vue` - 条件规则编辑器组件
  - `src/nodes/executors/index.ts` - executeSwitchNode 执行逻辑
  - `src/nodes/test/SwitchNode.test.ts` - 测试用例
  - `src/config/nodeUsageGuides.ts` - 用户指南文本

## ADDED Requirements

### Requirement: 条件组单层限制
系统 SHALL 限制条件组只能存在一层，不允许条件组嵌套条件组。

#### Scenario: 尝试在条件组内添加子条件组
- **WHEN** 用户尝试在条件组内添加子条件组
- **THEN** 系统不显示添加子条件组的选项

#### Scenario: 条件组内部只允许添加条件
- **WHEN** 用户在条件组内添加规则
- **THEN** 系统只允许添加条件规则，不允许添加嵌套条件组

### Requirement: 条件组之间的逻辑关系
系统 SHALL 支持配置条件组之间的逻辑关系（AND/OR）。

#### Scenario: 配置条件组之间的AND关系
- **WHEN** 用户有多个条件组并选择AND关系
- **THEN** 所有条件组都必须满足才能触发对应输出端口

#### Scenario: 配置条件组之间的OR关系
- **WHEN** 用户有多个条件组并选择OR关系
- **THEN** 任一条件组满足即可触发对应输出端口

### Requirement: 条件解析顺序
系统 SHALL 按照特定顺序解析条件：先解析独立条件，再解析条件组内部的条件。

#### Scenario: 混合条件和条件组的解析
- **GIVEN** switchRules 包含独立条件和条件组
- **WHEN** 执行条件评估
- **THEN** 系统按顺序评估每个规则项（条件或条件组），条件组内部的条件按其内部逻辑关系评估

## MODIFIED Requirements

### Requirement: SwitchConditionGroup 数据结构
`SwitchConditionGroup` 接口 SHALL 简化为不包含嵌套条件组。

**修改前：**
```typescript
export interface SwitchConditionGroup {
  id: string
  logic: LogicRelation
  rules: SwitchRule[]
  groups: SwitchConditionGroup[]  // 允许嵌套
}
```

**修改后：**
```typescript
export interface SwitchConditionGroup {
  id: string
  logic: LogicRelation  // 条件组内部条件的逻辑关系
  rules: SwitchRule[]
  // 移除 groups 字段
}
```

### Requirement: 顶层规则列表逻辑关系
顶层 `switchRules` 数组 SHALL 支持配置规则项之间的逻辑关系。

**新增字段：**
```typescript
// 在节点属性中新增
switchRulesLogic?: LogicRelation  // 顶层规则项之间的逻辑关系，默认为 'OR'
```

## REMOVED Requirements

### Requirement: 条件组嵌套支持
**Reason**: 简化配置结构，提高用户体验
**Migration**: 现有嵌套条件组数据需要展平处理或提示用户重新配置
