# ConditionRuleEditor 集成 UpstreamNodeSelector Spec

## Why
`ConditionRuleEditor.vue` 组件中存在内联的节点属性选择器实现（Popover + Cascader 逻辑），与 `ValueSourceSelector.vue` 之前的代码重复。`ValueSourceSelector.vue` 已经成功重构为使用封装的 `UpstreamNodeSelector.vue` 组件，但 `ConditionRuleEditor.vue` 尚未进行相同的重构。

## What Changes
- 在 `ConditionRuleEditor.vue` 中导入 `UpstreamNodeSelector` 组件
- 将模板中内联的节点属性选择器实现替换为 `UpstreamNodeSelector` 组件
- 移除 `ConditionRuleEditor.vue` 中重复的级联选择逻辑代码
- 保留原有的条件规则编辑功能和界面布局

## Impact
- Affected specs: 节点属性选择器
- Affected code:
  - `src/components/rules/ConditionRuleEditor.vue`
  - `src/components/selectors/UpstreamNodeSelector.vue`

## 现有代码分析

### ConditionRuleEditor.vue 中的内联实现

**计算属性重复 (行 159-177)**:
- `getSourceCurrentOptions` - 获取当前级别的级联选项

**函数逻辑重复 (行 179-220)**:
- `handleSourceOptionClick` - 处理选项点击，展开子节点或选中
- `handleSourceGoBack` - 返回上一级
- `sourceActivePath` - 追踪当前路径状态
- `sourcePopoverOpen` - 追踪 Popover 开关状态

**模板结构重复 (行 320-404)**:
- Popover 触发器按钮
- 返回上一级按钮
- 选项列表渲染
- 数据类型标签显示

### UpstreamNodeSelector.vue 组件接口

```typescript
interface Props {
  open: boolean
  upstreamNodes: UpstreamNode[]
  activePath?: string[]
  allowedDataTypes?: DataType[]
}

interface Emits {
  (e: 'update:open', value: boolean): void
  (e: 'select', value: { nodeId: string; fieldPath?: string; dataType?: DataType }): void
}
```

## ADDED Requirements

### Requirement: 组件集成
`ConditionRuleEditor.vue` SHALL 使用 `UpstreamNodeSelector.vue` 组件来实现源属性选择功能。

#### Scenario: 源属性选择
- **WHEN** 用户在 `ConditionRuleEditor` 中点击源属性选择按钮
- **THEN** 应使用 `UpstreamNodeSelector` 组件显示上游节点选择界面

### Requirement: 数据双向绑定
`ConditionRuleEditor.vue` SHALL 确保 `UpstreamNodeSelector` 的选择结果能够正确反映到条件规则的状态中。

#### Scenario: 选择结果同步
- **WHEN** 用户在 `UpstreamNodeSelector` 中完成节点属性选择
- **THEN** `ConditionRule` 的 `sourceNodeId`、`sourceFieldPath` 和 `sourceDataType` 应正确更新

## MODIFIED Requirements

### Requirement: 源属性选择器状态管理
`ConditionRuleEditor.vue` SHALL 使用 `ref<boolean>` 类型的 `sourcePopoverOpen` 来控制 `UpstreamNodeSelector` 的开关。

#### Scenario: Popover 开关控制
- **WHEN** 用户点击源属性选择按钮
- **THEN** `sourcePopoverOpen[rule.id]` 应设为 `true`
- **WHEN** 用户完成选择或点击外部
- **THEN** `sourcePopoverOpen[rule.id]` 应设为 `false`

## REMOVED Requirements

### Requirement: 内联级联选择逻辑
**Reason**: 移至 `UpstreamNodeSelector.vue` 组件统一实现
**Migration**: `ConditionRuleEditor.vue` 中的以下代码将被移除：
- `getSourceCurrentOptions` 计算属性
- `handleSourceOptionClick` 函数
- `handleSourceGoBack` 函数
- `sourceActivePath` ref
- 相关的 Popover 模板结构

### Requirement: 内联 Popover 模板
**Reason**: 使用 `UpstreamNodeSelector` 组件替代
**Migration**: 模板中行 320-404 的 Popover 结构将被替换为 `UpstreamNodeSelector` 组件调用
