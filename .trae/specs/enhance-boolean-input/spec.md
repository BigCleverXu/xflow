# 布尔类型输入变量下拉选择器增强 Spec

## Why
当前输入变量配置弹窗中，布尔类型变量使用普通输入框，用户需要手动输入 "true" 或 "false"，容易输入错误且用户体验不佳。应该使用下拉选择器来选择布尔值，提高输入效率和准确性。

## What Changes
- 在 `InputVariablesDialog.vue` 中，为布尔类型变量添加下拉选择器（Select组件）
- 支持选择 `true`、`false` 以及清空选项
- 子属性中的布尔类型变量同样使用下拉选择器

## Impact
- Affected specs: 输入变量配置弹窗
- Affected code:
  - `src/components/InputVariablesDialog.vue`

## ADDED Requirements

### Requirement: 布尔类型变量下拉选择器
布尔类型的输入变量应使用下拉选择器替代普通输入框，提供 `true` 和 `false` 两个选项。

#### Scenario: 布尔类型变量显示
- **WHEN** 变量类型为布尔类型（BOOLEAN）
- **THEN** 显示下拉选择器，包含"请选择"、`true`、`false` 三个选项

#### Scenario: 布尔值选择
- **WHEN** 用户从下拉选择器中选择 `true` 或 `false`
- **THEN** 变量值更新为对应的布尔值（不是字符串）

#### Scenario: 布尔值清空
- **WHEN** 用户选择"请选择"选项或清空选择
- **THEN** 变量值重置为空

#### Scenario: 必填布尔变量验证
- **WHEN** 布尔变量为必填项且未选择值
- **THEN** 显示必填提示错误信息

### Requirement: 子属性布尔类型变量
嵌套在对象类型变量中的布尔类型子属性同样使用下拉选择器。

#### Scenario: 子属性布尔变量显示
- **WHEN** 子属性类型为布尔类型
- **THEN** 显示下拉选择器，与主变量布尔选择器样式一致

## MODIFIED Requirements

### Requirement: 布尔类型输入控件
布尔类型变量的输入控件从普通输入框改为下拉选择器。

**原实现：**
```vue
<Input
  :model-value="variable.value"
  :placeholder="'请输入 true 或 false'"
  @update:model-value="handleValueChange(variable, $event)"
/>
```

**新实现：**
```vue
<Select
  :model-value="String(variable.value)"
  @update:model-value="handleBooleanChange(variable, $event)"
>
  <SelectTrigger>
    <SelectValue placeholder="请选择布尔值" />
  </SelectTrigger>
  <SelectContent>
    <SelectItem value="">请选择</SelectItem>
    <SelectItem value="true">true</SelectItem>
    <SelectItem value="false">false</SelectItem>
  </SelectContent>
</Select>
```

## REMOVED Requirements

无移除的需求。
