# 修复对象类型属性选择功能异常 Spec

## Why
组件重构后，级联选择器（Cascader）的交互逻辑存在问题：用户无法直接选择对象类型的属性，只能选择该对象属性下的最底层节点。这是因为点击有子属性的选项时，系统自动展开子属性而不是允许用户直接选择该选项。

## What Changes
- 修复级联选择器的点击事件处理逻辑
- 确保用户可以同时"选择对象"和"展开查看子属性"
- 添加视觉提示帮助用户理解交互方式

## Impact
- Affected specs: 组件库替换分析
- Affected code: 
  - `src/components/ValueSourceSelector.vue`
  - `src/components/OutputVariableItem.vue`
  - `src/components/ConditionRuleEditor.vue`
  - `src/components/SwitchRuleEditor.vue`

---

## ADDED Requirements

### Requirement: 级联选择器支持直接选择对象类型属性

#### 背景
当前级联选择器的交互逻辑存在问题：
- 点击有子属性的选项时，自动展开子属性
- 用户无法直接选择对象类型的属性本身

#### 问题定位
在 `handleOptionClick` 函数中：
```ts
const handleOptionClick = (option: CascaderOption) => {
  if (option.children && option.children.length > 0) {
    activePath.value = [...activePath.value, option.value]  // 自动展开
  } else {
    selectOption(option)  // 只有叶子节点才能选择
  }
}
```

这个逻辑导致有子属性的选项无法被直接选择。

#### 期望行为
1. 用户点击选项名称 -> 直接选择该选项（无论是否有子属性）
2. 用户点击展开按钮 -> 展开子属性列表
3. 用户可以在展开子属性后，选择任意层级的属性

#### Scenario: 选择对象类型属性
- **WHEN** 用户点击一个对象类型的选项名称
- **THEN** 系统应该选择该对象属性作为值来源
- **AND** 不应该自动展开子属性

#### Scenario: 展开并选择子属性
- **WHEN** 用户点击展开按钮
- **THEN** 系统应该展开子属性列表
- **AND** 用户可以继续选择子属性

---

## MODIFIED Requirements

### Requirement: 级联选择器 UI 优化

当前 UI 设计需要优化，让用户更清楚地理解交互方式：

1. **选项名称区域**：点击可选择该选项
2. **展开按钮**：点击可展开子属性（仅在有子属性时显示）

#### UI 改进
- 为展开按钮添加更明显的视觉样式
- 考虑添加提示文字说明交互方式

---

## REMOVED Requirements

无移除的需求。

---

## 修复方案

### 方案一：分离选择和展开操作（推荐）

修改模板结构，确保点击选项名称始终调用 `selectOption`：

```vue
<div v-for="option in currentLevelOptions" :key="option.value" 
     class="flex items-center justify-between px-2 py-1.5 text-sm rounded cursor-pointer hover:bg-accent hover:text-accent-foreground">
  <!-- 选项名称区域：点击选择 -->
  <div class="flex items-center gap-2 flex-1 min-w-0" @click="selectOption(option)">
    <span class="truncate">{{ option.label }}</span>
    <span v-if="option.dataType" class="text-xs px-1.5 py-0.5 rounded shrink-0">
      {{ getTypeLabel(option.dataType) }}
    </span>
  </div>
  <!-- 展开按钮：点击展开子属性 -->
  <button v-if="option.children && option.children.length > 0" 
          type="button" 
          class="p-0.5 hover:bg-accent rounded shrink-0 ml-2" 
          title="展开子属性" 
          @click.stop="handleOptionClick(option)">
    <ChevronRight class="w-4 h-4 opacity-50 shrink-0" />
  </button>
</div>
```

### 需要修改的文件

1. **ValueSourceSelector.vue** - 第 429-439 行
2. **OutputVariableItem.vue** - 第 327-337 行和第 432-442 行
3. **ConditionRuleEditor.vue** - 相关级联选择器部分
4. **SwitchRuleEditor.vue** - 相关级联选择器部分

---

## 风险评估

| 风险项 | 等级 | 说明 |
|--------|------|------|
| 功能回归 | 低 | 修改仅涉及事件处理逻辑 |
| 用户体验 | 低 | 改进后交互更直观 |
| 测试覆盖 | 中 | 需要添加相关测试用例 |
