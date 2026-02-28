# 修复计划：布尔值在切换运算符时未正确清空

## 问题描述
当上游为布尔节点，用户选择了"等于"或"不等于"运算符并选择了布尔值（true/false），然后切换到"为空"或"不为空"运算符时，布尔值选项没有被正确清空显示。

## 问题分析

### 当前代码流程
1. 用户切换运算符时，代码会清空 `fixedValue: undefined`
2. 但 `ValueSourceSelector` 组件中布尔选择器的逻辑是：
   ```vue
   :model-value="String(modelValue.fixedValue ?? true)"
   ```
3. 当 `fixedValue` 为 `undefined` 时，会默认显示 `true`

### 根本原因
`ValueSourceSelector.vue` 中的布尔选择器在 `fixedValue` 为 `undefined` 时，会默认显示 `true`，而不是显示空状态或占位符。

## 修复方案

### 方案：修改 ValueSourceSelector.vue
修改布尔选择器的默认值逻辑，当 `fixedValue` 为 `undefined` 时显示空值（让 Select 显示 placeholder）。

**修改文件**: `src/components/ValueSourceSelector.vue`

**修改内容**:
```vue
<!-- 修改前 -->
<Select
  v-if="shouldShowBooleanSelect"
  :model-value="String(modelValue.fixedValue ?? true)"
  ...
>

<!-- 修改后 -->
<Select
  v-if="shouldShowBooleanSelect"
  :model-value="modelValue.fixedValue !== undefined ? String(modelValue.fixedValue) : ''"
  ...
>
```

这样当 `fixedValue` 为 `undefined` 时，Select 会显示 placeholder "请选择布尔值"。

## 受影响的文件
| 文件 | 修改内容 |
|------|----------|
| `src/components/ValueSourceSelector.vue` | 修改布尔选择器的默认值逻辑 |

## 验证步骤
1. 选择布尔类型的上游属性
2. 选择"等于"运算符，选择布尔值 `true`
3. 切换运算符为"为空"
4. 验证：布尔值选择器应该隐藏，显示"此运算符无需目标值"
5. 切换运算符为"不等于"
6. 验证：布尔值选择器应该显示，且显示 placeholder "请选择布尔值"（而不是默认选中 `true`）

## 测试
- 运行现有测试确保功能正常
- 手动验证上述场景
