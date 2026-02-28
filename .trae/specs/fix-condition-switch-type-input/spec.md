# 条件判断节点和开关节点类型安全输入修复 Spec

## Why
当前条件判断节点和开关节点在配置规则时，固定值输入框统一使用文本输入框，导致以下问题：
1. 布尔类型属性需要手动输入 "true" 或 "false"，容易输入错误
2. 数值类型属性输入的值被当作字符串处理，导致比较逻辑错误
3. 布尔类型值与字符串类型值（如 `true` 与 `"true"`）之间的比较产生错误结果

## What Changes
- 在 `ValueSourceSelector.vue` 中，根据源属性的数据类型动态切换输入控件类型
- 布尔类型使用下拉选择框（Select），提供 "true" 和 "false" 选项
- 数值类型使用数字输入框（Input type="number"）
- 在执行器中正确转换固定值类型，确保类型安全的比较操作
- 修复比较函数中的类型转换逻辑

## Impact
- Affected specs: 条件判断节点、开关节点的规则配置
- Affected code:
  - `src/components/ValueSourceSelector.vue`
  - `src/nodes/executors/index.ts`

## ADDED Requirements

### Requirement: 布尔类型固定值下拉选择器
当源属性类型为布尔类型时，固定值输入控件应使用下拉选择器，提供 `true` 和 `false` 两个选项。

#### Scenario: 布尔类型源属性显示下拉选择器
- **WHEN** 用户选择了布尔类型的源属性
- **THEN** 固定值输入区域显示下拉选择器，包含"请选择"、`true`、`false` 三个选项

#### Scenario: 布尔值选择后正确存储
- **WHEN** 用户从下拉选择器中选择 `true` 或 `false`
- **THEN** 固定值存储为布尔类型值（不是字符串）

#### Scenario: 布尔值比较正确执行
- **WHEN** 执行条件判断时源属性值为布尔类型 `true`
- **AND** 固定值为布尔类型 `true`
- **THEN** 等于比较返回 `true`

### Requirement: 数值类型固定值数字输入框
当源属性类型为数值类型时，固定值输入控件应使用数字输入框。

#### Scenario: 数值类型源属性显示数字输入框
- **WHEN** 用户选择了数值类型的源属性
- **THEN** 固定值输入区域显示数字输入框（支持数字键盘、步进按钮）

#### Scenario: 数值输入后正确存储
- **WHEN** 用户在数字输入框中输入数值
- **THEN** 固定值存储为数值类型（不是字符串）

#### Scenario: 数值比较正确执行
- **WHEN** 执行条件判断时源属性值为数值 `10`
- **AND** 固定值为数值 `10`
- **THEN** 等于比较返回 `true`

### Requirement: 类型安全的比较操作
比较函数应正确处理不同数据类型的比较，避免类型强制转换导致的错误。

#### Scenario: 布尔类型严格比较
- **WHEN** 源属性值为布尔类型 `true`
- **AND** 固定值为字符串 `"true"`
- **THEN** 等于比较应返回 `false`（类型不匹配）

#### Scenario: 数值类型严格比较
- **WHEN** 源属性值为数值 `10`
- **AND** 固定值为字符串 `"10"`
- **THEN** 等于比较应返回 `false`（类型不匹配）

#### Scenario: 字符串类型比较
- **WHEN** 源属性值为字符串 `"hello"`
- **AND** 固定值为字符串 `"hello"`
- **THEN** 等于比较返回 `true`

## MODIFIED Requirements

### Requirement: ValueSourceSelector 组件类型感知
`ValueSourceSelector.vue` 组件需要感知源属性的数据类型，并据此提供相应的输入控件。

**原实现：**
```vue
<Input
  v-if="modelValue.valueType === 'fixed'"
  :model-value="modelValue.fixedValue"
  placeholder="输入固定值"
  @input="updateFixedValue"
/>
```

**新实现：**
```vue
<!-- 布尔类型：下拉选择器 -->
<Select v-if="shouldShowBooleanSelect" ...>
  <SelectItem value="true">true</SelectItem>
  <SelectItem value="false">false</SelectItem>
</Select>

<!-- 数值类型：数字输入框 -->
<Input
  v-else-if="shouldShowNumberInput"
  type="number"
  ...
/>

<!-- 默认：文本输入框 -->
<Input v-else ... />
```

### Requirement: 固定值类型转换
执行器中的 `evaluateConditionRule` 和 `evaluateSwitchRule` 函数需要根据源属性类型正确转换固定值。

**原实现：**
```typescript
if (rule.targetType === 'fixed') {
  targetValue = rule.fixedValue
  if (typeof targetValue === 'string' && !isNaN(Number(targetValue))) {
    targetValue = Number(targetValue)
  }
}
```

**新实现：**
```typescript
if (rule.targetType === 'fixed') {
  targetValue = rule.fixedValue
  // 根据源属性类型转换固定值
  if (sourceValue !== undefined && sourceValue !== null) {
    targetValue = convertToType(targetValue, typeof sourceValue)
  }
}
```

## REMOVED Requirements

无移除的需求。
