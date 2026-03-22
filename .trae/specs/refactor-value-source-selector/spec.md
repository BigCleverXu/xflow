# ValueSourceSelector 组件重构 Spec

## Why

当前 ValueSourceSelector.vue 组件存在以下问题：
1. **Props 冗余混乱**：`useNodeInput` 和 `enableTemplate` 两个布尔值组合产生4种模式，但实际只用了3种
2. **模板过于冗长**：大量 v-if/v-else 分支导致模板难以维护
3. **计算属性碎片化**：多个相关计算属性可以合并简化
4. **模式概念不清晰**：用户难以理解不同模式的用途

## What Changes

- 简化 Props：用 `mode` 枚举替换 `useNodeInput` 和 `enableTemplate`
- 重构模板结构：使用计算属性确定显示模式，简化条件分支
- 合并碎片化计算属性：减少重复逻辑
- 保持功能兼容：重构后三种模式与之前实际使用的三种模式完全兼容

## Impact

- Affected code: src/components/selectors/ValueSourceSelector.vue
- 需要更新使用该组件的所有父组件

---

## MODIFIED Requirements

### Requirement: ValueSourceSelector 模式简化

**原 Props 结构**:
```typescript
interface Props {
  modelValue: ValueSource
  lf: any
  nodeId: string
  placeholder?: string
  disabled?: boolean
  enableTemplate?: boolean    // 控制是否显示变量插入按钮
  allowedDataTypes?: DataType[]
  useNodeInput?: boolean     // 控制是否使用 NodeRefEditor
}
```

**新 Props 结构**:
```typescript
type ValueSourceMode = 'simple' | 'node' | 'rich'

interface Props {
  modelValue: ValueSource
  lf: any
  nodeId: string
  placeholder?: string
  disabled?: boolean
  mode?: ValueSourceMode     // 替换 enableTemplate 和 useNodeInput
  allowedDataTypes?: DataType[]
}
```

**模式映射关系**:
| 原 useNodeInput | 原 enableTemplate | 新 mode | 说明 |
|----------------|-------------------|---------|------|
| false | false | 'simple' | 普通输入模式，仅固定值 |
| false | true | 'simple' | 普通输入模式 + 变量插入（通过slot支持） |
| true | - | 'rich' | DIV输入模式，NodeRefEditor |
| - | - | 'node' | 节点引用模式 |

**新模式说明**:

#### 模式 1: simple (普通输入模式)
- **WHEN** mode = 'simple'
- **THEN** 仅显示普通文本输入框
- **AND** 支持变量插入功能（通过 UpstreamNodeSelector）
- **AND** 不允许直接引用上游节点属性作为完整值

#### 模式 2: node (节点引用模式)
- **WHEN** mode = 'node'
- **THEN** 仅允许选择上游节点属性
- **AND** 不显示固定值输入
- **AND** 通过 UpstreamNodeSelector 选择节点和字段

#### 模式 3: rich (DIV输入模式)
- **WHEN** mode = 'rich'
- **THEN** 使用 NodeRefEditor 组件
- **AND** 支持在文本中嵌入节点引用
- **AND** 支持触发的变量插入

### Requirement: 简化模板结构

**原模板问题**:
- 6个主要条件分支
- 重复的 Input 组件定义
- 复杂的条件表达式

**新模板结构**:
```vue
<template>
  <div class="grid grid-cols-[auto_1fr] items-center gap-1">
    <!-- 切换按钮 -->
    <Button @click="toggleValueType">...</Button>

    <!-- 根据模式渲染不同输入控件 -->
    <component :is="inputComponent" v-bind="inputProps" />
  </div>
</template>
```

**改进**:
- 使用计算属性 `inputComponent` 和 `inputProps` 决定渲染内容
- 将重复的 Input 属性绑定提取到计算属性
- 减少模板中的条件分支数量

### Requirement: 合并计算属性

**原计算属性**:
- `isBooleanType`
- `isNumberType`
- `shouldShowBooleanSelect`
- `shouldShowNumberInput`

**新计算属性**:
- `isFixedValue` - 是否为固定值模式
- `showBooleanSelect` - 是否显示布尔选择器
- `showNumberInput` - 是否显示数字输入框
- `showTextInput` - 是否显示文本输入框
- `showNodeSelector` - 是否显示节点选择器

### Requirement: 保持向后兼容

- 更新所有使用 ValueSourceSelector 的父组件
- 确保 `enableTemplate` 和 `useNodeInput` props 可以通过适配层兼容（可选，标记为 deprecated）

---

## 附录：模式详细说明

### 模式1: simple (普通输入模式)
**使用场景**: 需要输入固定值，或需要插入变量引用到固定值中的场景

**显示效果**:
- 左侧切换按钮（Link 图标）
- 右侧输入框 + 可选的变量插入按钮

**数据流**:
- `valueType: 'fixed'` 时使用
- `fixedValue` 存储用户输入的固定值

### 模式2: node (节点引用模式)
**使用场景**: 只允许从上游节点选择属性，不允许输入固定值

**显示效果**:
- 左侧切换按钮（Edit 图标）
- 右侧显示当前选择的节点路径或占位符

**数据流**:
- `valueType: 'node'` 时使用
- `sourceNodeId` 和 `sourceFieldPath` 存储选择的节点信息

### 模式3: rich (DIV输入模式)
**使用场景**: 需要在文本中嵌入多个节点引用的场景

**显示效果**:
- 左侧切换按钮（Edit 图标）
- 右侧 DIV 编辑器，支持富文本和节点引用标签

**数据流**:
- `valueType: 'fixed'` 时使用
- `fixedValue` 存储包含 `{{nodeId.fieldPath}}` 格式引用的文本

---

## 迁移指南

### 父组件更新

| 原 props | 新 mode 值 |
|----------|-----------|
| `useNodeInput: true` | `mode: 'rich'` |
| `enableTemplate: true` | `mode: 'simple'` |
| 都不设置 | `mode: 'node'` |
| `useNodeInput: false, enableTemplate: false` | `mode: 'simple'` |
