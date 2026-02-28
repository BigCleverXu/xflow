# 移除开关节点正则匹配选项 Spec

## Why
开关节点的正则匹配选项功能需要被完全移除，可能是由于安全考虑（正则表达式可能导致ReDoS攻击）或功能简化需求。

## What Changes
- 删除 `SwitchOperator.REGEX` 枚举值
- 删除执行器中正则匹配的实现逻辑
- 删除UI组件中正则匹配的选项
- 删除文档中正则匹配的说明
- 删除测试文件中正则匹配相关的测试用例

## Impact
- Affected specs: 开关节点功能
- Affected code:
  - `src/types/model/node.ts` - 类型定义
  - `src/nodes/executors/index.ts` - 执行器实现
  - `src/components/SwitchRuleEditor.vue` - UI组件
  - `src/config/nodeUsageGuides.ts` - 使用说明
  - `src/nodes/test/SwitchNode.test.ts` - 测试文件

## ADDED Requirements
### Requirement: 移除正则匹配功能
系统 SHALL 不再提供开关节点的正则匹配选项。

#### Scenario: 用户配置开关规则时
- **WHEN** 用户在开关节点配置规则
- **THEN** 运算符选项中不再显示"正则匹配"选项

#### Scenario: 执行开关节点时
- **WHEN** 开关节点执行条件判断
- **THEN** 不再支持正则匹配运算符

## REMOVED Requirements
### Requirement: 正则匹配运算符
**Reason**: 功能移除需求
**Migration**: 已有使用正则匹配的规则将无法正常工作，用户需手动修改为其他运算符
