# ValueSourceSelector 组件整合 NodeRefEditor Spec

## Why
当前 ValueSourceSelector.vue 组件使用普通 Input 输入框，当需要输入包含节点属性引用的文本时，用户体验不够直观。需要整合 NodeRefEditor.vue 组件，提供两种输入模式切换：普通输入框模式和富文本编辑器模式。

## What Changes
- 为 ValueSourceSelector.vue 添加 `useNodeInput` prop（布尔类型，默认 false）
- 当 `useNodeInput` 为 false 时，保持原有普通 Input 输入框逻辑
- 当 `useNodeInput` 为 true 时，显示 NodeRefEditor.vue 组件
- 保持组件其他所有现有逻辑不变

## Impact
- Affected specs: http-params 组件、condition-editor 组件
- Affected code: `src/components/selectors/ValueSourceSelector.vue`

## ADDED Requirements

### Requirement: useNodeInput Props
系统 SHALL 提供 `useNodeInput` 属性控制输入框类型。

#### Props:
- `useNodeInput: boolean` - 是否使用 NodeRefEditor 组件（默认 false）

#### Scenario: 普通输入模式
- **WHEN** `useNodeInput` 为 false
- **THEN** 显示普通 Input 输入框
- **AND** 保持原有所有功能

#### Scenario: 富文本编辑模式
- **WHEN** `useNodeInput` 为 true
- **THEN** 显示 NodeRefEditor.vue 组件
- **AND** 支持节点引用插入和显示

### Requirement: 功能完整性
系统 SHALL 在两种模式下保持所有现有功能不变。

#### Scenario: 值类型切换
- **WHEN** 用户切换值类型（fixed/node）
- **THEN** 输入框类型跟随变化

#### Scenario: 数据绑定
- **WHEN** `useNodeInput` 为 true
- **THEN** NodeRefEditor 的 v-model 与 `modelValue.fixedValue` 绑定

## MODIFIED Requirements

### Requirement: ValueSourceSelector 组件扩展
ValueSourceSelector 组件 SHALL 支持两种输入框模式切换。

## REMOVED Requirements
- 无

## 组件接口设计

```typescript
// ValueSourceSelector.vue
interface Props {
  // ... 现有 props
  useNodeInput?: boolean  // 新增：是否使用 NodeRefEditor
}
```

## 使用示例

```vue
<!-- 普通模式（默认） -->
<ValueSourceSelector v-model="valueSource" :lf="lf" :node-id="nodeId" />

<!-- 富文本编辑模式 -->
<ValueSourceSelector v-model="valueSource" :lf="lf" :node-id="nodeId" :use-node-input="true" />
```
