# 优化结束节点变量切换逻辑 Spec

## Why
当前结束节点的输出变量配置中，当对象类型的变量设置了子属性后，虽然无法选择上游节点属性，但仍然可以切换到"固定值"模式。这不符合逻辑直觉——有子属性的对象类型变量，其值应该由子属性组合构成，而不是手动输入固定值。

## What Changes
- 修改 `VariableItemBase` 组件，当变量为对象类型且设置了子属性时，隐藏值来源切换图标和输入框
- 保持"添加子属性"按钮，以便用户管理子属性

## Impact
- Affected specs: 结束节点输出变量配置
- Affected code:
  - `src/components/variables/VariableItemBase.vue`

## ADDED Requirements

### Requirement: 对象类型有子属性时禁止切换
当变量的 `type` 为 `OBJECT` 且 `children` 存在且有元素时，该变量不应显示值来源切换按钮（切换到节点属性/切换到固定值）和固定值输入框。

#### Scenario: 对象类型有子属性时隐藏切换控件
- **WHEN** 变量类型为 OBJECT
- **AND** 该变量已添加子属性（children 存在且 length > 0）
- **THEN** 不显示切换到节点属性/固定值的图标按钮
- **AND** 不显示固定值输入框
- **AND** 仍显示"添加子属性"按钮

#### Scenario: 对象类型无子属性时正常显示
- **WHEN** 变量类型为 OBJECT
- **AND** 该变量没有子属性
- **THEN** 正常显示切换按钮和值来源选择器

#### Scenario: 非对象类型正常显示
- **WHEN** 变量类型不为 OBJECT
- **THEN** 正常显示切换按钮和值来源选择器

## Technical Details

### 当前逻辑
```typescript
const shouldDisableValueSource = computed(() => {
  return isObjectType.value && hasChildren.value
})
// 仅禁用选择器，但仍显示切换按钮
```

### 修改后逻辑
```typescript
const shouldHideValueSourceControls = computed(() => {
  return isObjectType.value && hasChildren.value
})
// 完全隐藏切换按钮和固定值输入框
```
