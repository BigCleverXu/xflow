# 删除开关节点顶层规则关系功能 Spec

## Why
开关节点的"顶层规则关系"功能（AND/OR 逻辑选择）增加了用户配置的复杂性，且在实际使用场景中，条件组内部的逻辑关系已经能够满足大多数需求。移除该功能可以简化用户界面，降低配置复杂度，提升用户体验。

## What Changes
- **前端界面调整**
  - 移除 SwitchRuleEditor.vue 中的顶层规则关系选择器 UI（第 334-346 行）
  - 移除相关的 computed 属性 `rulesLogic` 和 `hasMultipleRules`
  - 移除 props 中的 `switchRulesLogic` 参数
  - 移除 emit 中的 `update:switchRulesLogic` 事件

- **后端逻辑处理**
  - 移除 switch-node.executor.ts 中的 `switchRulesLogic` 参数处理逻辑
  - 将多规则匹配逻辑固定为 OR 模式（第一个匹配的规则生效）
  - 移除 AND 逻辑相关的代码分支

- **类型定义清理**
  - 保留 LogicRelation 类型（条件组内部仍使用）
  - 移除与顶层规则关系相关的类型引用

- **测试更新**
  - 更新单元测试，移除 AND 逻辑相关的测试用例
  - 更新端到端测试，确保功能移除后系统正常运行

## Impact
- Affected specs: 开关节点规则配置功能
- Affected code:
  - `src/components/SwitchRuleEditor.vue` - 移除顶层规则关系 UI
  - `src/components/NodeConfig.vue` - 移除 switchRulesLogic 双向绑定
  - `src/composables/useNodeConfig.ts` - 移除 switchRulesLogic 状态管理
  - `src/nodes/executors/nodes/switchNode.ts` - 移除 switchRulesLogic 参数处理
  - `backend/src/modules/workflow/executors/nodes/switch-node.executor.ts` - 移除 switchRulesLogic 参数处理
  - `tests/nodes/SwitchNode.test.ts` - 更新测试用例
  - `backend/src/modules/workflow/executors/nodes/switch-node.executor.spec.ts` - 更新测试用例

## ADDED Requirements

### Requirement: 简化的规则匹配逻辑
系统 SHALL 在开关节点中使用固定的 OR 逻辑进行规则匹配，即第一个匹配的规则生效。

#### Scenario: 多规则匹配
- **WHEN** 开关节点有多个规则或条件组
- **THEN** 系统按顺序评估规则，第一个匹配的规则决定输出端口

#### Scenario: 无匹配规则
- **WHEN** 所有规则都不匹配
- **THEN** 输出到默认端口

## MODIFIED Requirements

### Requirement: 开关节点规则编辑器
系统 SHALL 提供简化的开关节点规则编辑界面，不再显示顶层规则关系选择器。

#### Scenario: 用户配置规则
- **WHEN** 用户在开关节点配置多个规则
- **THEN** 界面仅显示规则列表，不显示顶层逻辑关系选择器

#### Scenario: 条件组内部逻辑
- **WHEN** 用户创建条件组
- **THEN** 条件组内部仍可选择 AND 或 OR 逻辑

## REMOVED Requirements

### Requirement: 顶层规则关系选择
**Reason**: 简化用户界面，降低配置复杂度。条件组内部逻辑已能满足需求。
**Migration**: 现有使用 AND 逻辑的工作流需要用户手动调整为条件组形式，或接受新的 OR 逻辑行为。
