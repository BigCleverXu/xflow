# 优化工作流结束节点属性引用机制 Spec

## Why
当前结束节点的输出变量配置中，当父级变量（如 `a`）添加了子属性（如 `b`）后，父级变量 `a` 和所有子属性（包括 `b`）都无法选择上游节点的属性。这限制了用户在复杂数据结构中引用上游节点的能力。

## What Changes
- 调整 `VariableItemBase` 组件，使其能够像顶层变量一样支持上游节点属性选择
- 传递必要的 props（`lf`、`nodeId`、`upstreamNodes`）到递归渲染的子组件中
- 保持父级变量（`a`）本身的引用规则不变（无法选择上游节点）

## Impact
- Affected specs: 结束节点输出变量配置
- Affected code:
  - `src/components/variables/VariableItemBase.vue`
  - `src/components/variables/VariableItemWithSource.vue`
  - `src/components/variables/OutputVariablesEditor.vue`

## ADDED Requirements

### Requirement: 子属性支持上游节点引用
子属性（如 `b`）应该能够选择上游节点的属性作为其值来源，即使父属性（如 `a`）已经定义了子节点。

#### Scenario: 子属性成功引用上游节点
- **WHEN** 用户在父变量 `a` 下添加了子属性 `b`
- **AND** 用户点击子属性 `b` 的值来源选择器
- **THEN** 系统显示上游节点选择器
- **AND** 用户可以选择上游节点的属性
- **AND** 子属性 `b` 的值成功关联到所选上游节点属性

#### Scenario: 父属性规则保持不变
- **WHEN** 用户在父变量 `a` 下添加了子属性 `b`
- **AND** 用户点击父属性 `a` 的值来源选择器
- **THEN** 系统禁用该选择器
- **AND** 显示提示"已添加子节点，不再支持输入"

## MODIFIED Requirements

### Requirement: VariableItemBase 支持上游节点选择
`VariableItemBase` 组件在递归渲染子节点时，应支持与顶层节点相同的上游节点属性选择功能。

## REMOVED Requirements
无

## Technical Details

### 现有逻辑
```typescript
// VariableItemWithSource.vue
const shouldDisableValueSource = computed(() => {
  return isObjectType.value && hasChildren.value
})
```

### 修改后的逻辑
- `VariableItemBase` 需要接收 `lf`、`nodeId`、`upstreamNodes` 等 props
- `VariableItemBase` 需要为每个子节点渲染 `UpstreamNodeSelector`（类似于 `VariableItemWithSource` 的行为）
- 父级变量的引用规则保持不变（当 `hasChildren` 为 true 时禁用）
