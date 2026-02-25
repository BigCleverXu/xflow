# 修复子属性层级添加错误 Spec

## Why
当前在嵌套对象属性中添加子属性时存在逻辑错误：当用户在父属性下的子属性（已为对象类型）中点击"添加子属性"按钮时，新属性被错误地添加到与该子属性平级的位置，而非正确地嵌套到该子属性的 children 数组中。

## What Changes
- 修复 `InputVariableItem.vue` 中子属性添加逻辑
- 修复 `OutputVariableItem.vue` 中子属性添加逻辑
- 修改 `add-child` 事件处理，使其正确将新属性添加到目标子属性的 children 中

## Impact
- Affected specs: 变量配置界面
- Affected code:
  - `src/components/InputVariableItem.vue`
  - `src/components/OutputVariableItem.vue`

## ADDED Requirements

### Requirement: 正确的子属性嵌套添加
当用户在任意层级的对象类型属性上点击"添加子属性"按钮时，新属性应正确添加到该属性的 children 数组中，而非添加到其父级或同级。

#### Scenario: 在子属性中添加子属性
- **WHEN** 用户有一个对象类型的子属性（如 `parent.child`），该子属性也是对象类型
- **AND** 用户点击该子属性的"添加子属性"按钮
- **THEN** 新属性应添加为该子属性的子属性（即 `parent.child.newProperty`），而非与 `child` 平级

#### Scenario: 多层嵌套属性添加
- **WHEN** 用户有多层嵌套的对象属性结构
- **AND** 用户在任意层级的对象属性上点击"添加子属性"
- **THEN** 新属性应正确添加到对应层级的 children 中

## MODIFIED Requirements

### Requirement: add-child 事件处理逻辑
修改 add-child 事件的处理方式，使其能够正确识别目标属性并将新子属性添加到正确的位置。

**原逻辑（错误）：**
```typescript
// 父组件监听子组件的 add-child 事件时
@add-child="() => {
  const newChild = createNewVariable()
  // 错误：添加到父级的 children，而非触发事件的子属性的 children
  const newChildren = [...(variable.children || []), newChild]
  emit('update', { ...variable, children: newChildren })
}"
```

**新逻辑（正确）：**
```typescript
// 子组件直接处理添加逻辑，更新自身的 children
const addChildToSelf = () => {
  const newChild = createNewVariable()
  const newChildren = [...(props.variable.children || []), newChild]
  emit('update', { ...props.variable, children: newChildren })
}
```

## REMOVED Requirements
无
