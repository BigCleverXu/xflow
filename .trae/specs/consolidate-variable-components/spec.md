# 变量组件整合重构 Spec

## Why
根据之前的组件分析报告，`/src/components/variables` 目录下的组件存在大量重复代码（约30%冗余率）。具体表现为：
- `InputVariableItem.vue`、`InputNodeVariableItem.vue`、`OutputVariableItem.vue`、`OutputPropertyItem.vue`、`OutputTypeItem.vue` 这些组件共享约70-80%的代码逻辑
- `InputVariablesEditor.vue`、`OutputVariablesEditor.vue`、`OutputPropertiesEditor.vue`、`OutputTypeEditor.vue` 这些编辑器组件共享约55-65%的代码逻辑

需要创建标准化的可复用组件来消除冗余，提高代码可维护性。

## What Changes
- 创建通用的 `VariableItemBase.vue` 组件，统一变量项编辑逻辑
- 创建通用的 `VariablesEditorBase.vue` 组件，统一编辑器容器逻辑
- 重构现有组件使用新的基础组件
- **BREAKING**: 移除重复组件，更新所有引用

## Impact
- Affected specs: analyze-component-redundancy, refactor-component-redundancy
- Affected code: 
  - src/components/variables/ 目录下所有组件
  - 引用这些组件的父组件

---

## ADDED Requirements

### Requirement: 创建 VariableItemBase 基础组件
系统 SHALL 提供一个通用的变量项编辑组件，支持以下功能：
- 变量名称编辑（带验证）
- 类型选择（支持所有 DataType）
- 必填/可选切换
- 子属性管理（对象类型）
- 递归嵌套支持
- 值来源选择（可选功能）

#### Scenario: 基础变量项编辑
- **WHEN** 使用 VariableItemBase 组件编辑简单变量
- **THEN** 组件应显示：
  - 变量名称输入框（带字符计数）
  - 类型选择下拉框
  - 必填/可选切换按钮
  - 删除按钮

#### Scenario: 对象类型变量编辑
- **WHEN** 变量类型为 OBJECT
- **THEN** 组件应显示：
  - 添加子属性按钮
  - 子属性列表（递归渲染）
  - 展开/折叠控制

#### Scenario: 验证错误显示
- **WHEN** 变量名称为空或重复
- **THEN** 组件应显示相应的错误提示

---

### Requirement: 创建 VariablesEditorBase 基础组件
系统 SHALL 提供一个通用的变量编辑器容器组件，支持以下功能：
- 变量列表管理（添加/更新/删除）
- 重复名称检测
- 空名称检测
- 空状态显示
- 标题和描述配置

#### Scenario: 变量列表管理
- **WHEN** 使用 VariablesEditorBase 组件
- **THEN** 组件应提供：
  - 添加变量按钮
  - 变量列表渲染
  - 空状态提示

#### Scenario: 验证状态传递
- **WHEN** 存在重复或空名称的变量
- **THEN** 组件应将验证状态传递给子组件显示错误

---

### Requirement: 重构 InputVariableItem 组件
系统 SHALL 重构 InputVariableItem 组件使用 VariableItemBase。

#### Scenario: 功能保持
- **WHEN** 重构 InputVariableItem
- **THEN** 所有现有功能应保持不变：
  - 变量名称编辑
  - 类型选择
  - 必填切换
  - 子属性管理
  - 验证错误显示

---

### Requirement: 重构 OutputVariableItem 组件
系统 SHALL 重构 OutputVariableItem 组件使用 VariableItemBase。

#### Scenario: 功能保持
- **WHEN** 重构 OutputVariableItem
- **THEN** 所有现有功能应保持不变：
  - 变量名称编辑
  - 类型选择
  - 子属性管理
  - 值来源选择（上游节点或固定值）
  - 验证错误显示

---

### Requirement: 重构 OutputPropertyItem 组件
系统 SHALL 重构 OutputPropertyItem 组件使用 VariableItemBase。

#### Scenario: 功能保持
- **WHEN** 重构 OutputPropertyItem
- **THEN** 所有现有功能应保持不变：
  - 属性名称编辑
  - 类型选择
  - 必填切换
  - 子属性管理

---

### Requirement: 重构 OutputTypeItem 组件
系统 SHALL 重构 OutputTypeItem 组件使用 VariableItemBase。

#### Scenario: 功能保持
- **WHEN** 重构 OutputTypeItem
- **THEN** 所有现有功能应保持不变：
  - 属性名称编辑
  - 类型选择
  - 子属性管理

---

### Requirement: 移除 InputNodeVariableItem 组件
系统 SHALL 移除 InputNodeVariableItem 组件，其功能由 InputVariableItem 或 VariableItemBase 替代。

#### Scenario: 引用更新
- **WHEN** 移除 InputNodeVariableItem
- **THEN** 所有引用该组件的地方应更新为使用 InputVariableItem 或 VariableItemBase

---

### Requirement: 重构编辑器容器组件
系统 SHALL 重构编辑器容器组件使用 VariablesEditorBase。

#### Scenario: InputVariablesEditor 重构
- **WHEN** 重构 InputVariablesEditor
- **THEN** 组件应使用 VariablesEditorBase 并保持所有现有功能

#### Scenario: OutputVariablesEditor 重构
- **WHEN** 重构 OutputVariablesEditor
- **THEN** 组件应使用 VariablesEditorBase 并保持所有现有功能

#### Scenario: OutputPropertiesEditor 重构
- **WHEN** 重构 OutputPropertiesEditor
- **THEN** 组件应使用 VariablesEditorBase 并保持所有现有功能

#### Scenario: OutputTypeEditor 重构
- **WHEN** 重构 OutputTypeEditor
- **THEN** 组件应使用 VariablesEditorBase 并保持所有现有功能

---

## MODIFIED Requirements
无

## REMOVED Requirements
无

---

## 附录：组件对比分析

### 变量项组件对比

| 功能特性 | InputVariableItem | InputNodeVariableItem | OutputVariableItem | OutputPropertyItem | OutputTypeItem |
|---------|-------------------|----------------------|-------------------|-------------------|----------------|
| 名称编辑 | ✅ | ✅ | ✅ | ✅ | ✅ |
| 类型选择 | ✅ | ✅ | ✅ | ✅ | ✅ |
| 必填切换 | ✅ | ✅ | ❌ | ✅ | ❌ |
| 子属性管理 | ✅ | ✅ | ✅ | ✅ | ✅ |
| 值来源选择 | ❌ | ✅ | ✅ | ❌ | ❌ |
| 验证错误 | ✅ | ✅ | ✅ | ✅ | ✅ |
| 展开/折叠 | ✅ | ❌ | ✅ | ✅ | ✅ |

### 编辑器组件对比

| 功能特性 | InputVariablesEditor | OutputVariablesEditor | OutputPropertiesEditor | OutputTypeEditor |
|---------|---------------------|----------------------|----------------------|------------------|
| 添加变量 | ✅ | ✅ | ✅ | ✅ |
| 更新变量 | ✅ | ✅ | ✅ | ✅ |
| 删除变量 | ✅ | ✅ | ✅ | ✅ |
| 重复检测 | ✅ | ✅ | ✅ | ✅ |
| 空名称检测 | ✅ | ✅ | ❌ | ✅ |
| 空状态UI | ✅ | ✅ | ✅ | ✅ |
| 上游节点 | ❌ | ✅ | ❌ | ❌ |

### 重复代码统计

| 组件类型 | 组件数量 | 总代码行数 | 可复用代码行数 | 复用率 |
|---------|---------|-----------|---------------|-------|
| 变量项组件 | 5 | ~1500 | ~1050 | 70% |
| 编辑器组件 | 4 | ~600 | ~360 | 60% |
| **总计** | **9** | **~2100** | **~1410** | **67%** |
