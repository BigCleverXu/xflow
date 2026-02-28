# 增强条件节点比较方法 Spec

## Why
条件节点当前的比较运算符数量少于开关节点，缺少"包含"和"不包含"这两个常用的字符串/数组比较方法，导致用户在配置条件规则时无法进行包含性判断，功能不完整。

## What Changes
- 在 `ConditionOperator` 枚举中添加 `CONTAINS` 和 `NOT_CONTAINS` 运算符
- 在执行器的 `compareValues` 函数中添加对应的比较逻辑
- 在 `ConditionRuleEditor.vue` 组件中添加对应的 UI 选项
- 添加相关测试用例验证功能正确性

## Impact
- Affected specs: 条件节点功能
- Affected code:
  - `src/types/model/node.ts` - 类型定义
  - `src/nodes/executors/index.ts` - 执行器实现
  - `src/components/ConditionRuleEditor.vue` - UI组件
  - `src/nodes/test/ConditionExecutor.test.ts` - 测试文件

## ADDED Requirements
### Requirement: 条件节点包含/不包含运算符
系统 SHALL 为条件节点提供"包含"和"不包含"比较运算符。

#### Scenario: 字符串包含判断
- **WHEN** 用户配置条件规则使用"包含"运算符
- **AND** 源值为字符串 "hello world"
- **AND** 目标值为字符串 "world"
- **THEN** 条件判断结果为 true

#### Scenario: 字符串不包含判断
- **WHEN** 用户配置条件规则使用"不包含"运算符
- **AND** 源值为字符串 "hello world"
- **AND** 目标值为字符串 "foo"
- **THEN** 条件判断结果为 true

#### Scenario: 数组包含判断
- **WHEN** 用户配置条件规则使用"包含"运算符
- **AND** 源值为数组 [1, 2, 3]
- **AND** 目标值为数字 2
- **THEN** 条件判断结果为 true

#### Scenario: 数组不包含判断
- **WHEN** 用户配置条件规则使用"不包含"运算符
- **AND** 源值为数组 [1, 2, 3]
- **AND** 目标值为数字 5
- **THEN** 条件判断结果为 true

## MODIFIED Requirements
### Requirement: 条件节点运算符列表
条件节点 SHALL 支持以下完整运算符列表：
- 等于 (==)
- 不等于 (!=)
- 大于 (>)
- 小于 (<)
- 大于等于 (>=)
- 小于等于 (<=)
- 包含
- 不包含
