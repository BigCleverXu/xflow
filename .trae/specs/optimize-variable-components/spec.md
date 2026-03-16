# 变量组件系统性优化 Spec

## Why
根据之前的 `consolidate-variable-components` 重构，虽然已创建了 `VariableItemBase.vue` 基础组件，但仍存在以下问题：
1. `InputVariableItem.vue` 与 `OutputPropertyItem.vue` 功能完全相同，仅类型名称和 placeholder 不同
2. `InputVariableWithSourceItem.vue` 与 `OutputVariableItem.vue` 功能高度相似，仅获取 upstreamNodes 的方式不同
3. `OutputTypeItem.vue` 与其他 Item 组件也高度相似
4. 组件命名不够清晰，无法直观区分组件的用途

需要进一步整合这些功能重复的组件，制定统一的命名规范，减少组件数量，提高代码可维护性。

## What Changes
- 合并 `InputVariableItem.vue` 与 `OutputPropertyItem.vue` 为统一组件
- 合并 `InputVariableWithSourceItem.vue` 与 `OutputVariableItem.vue` 为统一组件
- 重命名组件以符合统一的命名规范
- **BREAKING**: 移除冗余组件，更新所有引用

## Impact
- Affected specs: consolidate-variable-components
- Affected code:
  - src/components/variables/ 目录下所有组件
  - src/components/node-config/InputFieldSelector.vue
  - 所有引用这些组件的父组件

---

## ADDED Requirements

### Requirement: 制定组件命名规范
系统 SHALL 遵循以下组件命名规范：

#### 命名规则
1. **基础组件**: `VariableItemBase.vue` - 通用变量项基础组件
2. **简单变量项**: `VariableItem.vue` - 基础变量项（无值来源选择）
3. **带来源变量项**: `VariableItemWithSource.vue` - 带值来源选择的变量项
4. **编辑器组件**: `VariablesEditor.vue` - 变量列表编辑器
5. **对话框组件**: `VariablesDialog.vue` - 变量配置对话框

#### Scenario: 命名一致性
- **WHEN** 创建新的变量相关组件
- **THEN** 应遵循上述命名规范

---

### Requirement: 合并 InputVariableItem 与 OutputPropertyItem
系统 SHALL 将 `InputVariableItem.vue` 和 `OutputPropertyItem.vue` 合并为统一的 `VariableItem.vue` 组件。

#### Scenario: 统一组件功能
- **WHEN** 使用 VariableItem 组件
- **THEN** 组件应支持：
  - 变量/属性名称编辑（通过 namePlaceholder 属性配置）
  - 类型选择
  - 必填/可选切换（通过 showRequired 属性配置）
  - 子属性管理
  - 验证错误显示

#### Scenario: 向后兼容
- **WHEN** 重构完成后
- **THEN** 所有现有功能应保持不变

---

### Requirement: 合并 InputVariableWithSourceItem 与 OutputVariableItem
系统 SHALL 将 `InputVariableWithSourceItem.vue` 和 `OutputVariableItem.vue` 合并为统一的 `VariableItemWithSource.vue` 组件。

#### Scenario: 统一组件功能
- **WHEN** 使用 VariableItemWithSource 组件
- **THEN** 组件应支持：
  - 变量名称编辑
  - 类型选择
  - 子属性管理
  - 值来源选择（上游节点或固定值）
  - 验证错误显示

#### Scenario: 灵活的 upstreamNodes 获取
- **WHEN** 组件需要获取上游节点
- **THEN** 应支持两种方式：
  - 直接传入 upstreamNodes 数组
  - 传入 lf 和 nodeId 自动获取

---

### Requirement: 重构 OutputTypeItem
系统 SHALL 重构 `OutputTypeItem.vue` 使用统一的 `VariableItem.vue` 组件。

#### Scenario: 功能保持
- **WHEN** 重构 OutputTypeItem
- **THEN** 所有现有功能应保持不变

---

### Requirement: 更新编辑器组件引用
系统 SHALL 更新所有编辑器组件使用新的统一组件。

#### Scenario: InputVariablesEditor 更新
- **WHEN** 重构 InputVariablesEditor
- **THEN** 应使用 VariableItem 替代 InputVariableItem

#### Scenario: OutputVariablesEditor 更新
- **WHEN** 重构 OutputVariablesEditor
- **THEN** 应使用 VariableItemWithSource 替代 OutputVariableItem

#### Scenario: OutputPropertiesEditor 更新
- **WHEN** 重构 OutputPropertiesEditor
- **THEN** 应使用 VariableItem 替代 OutputPropertyItem

#### Scenario: OutputTypeEditor 更新
- **WHEN** 重构 OutputTypeEditor
- **THEN** 应使用 VariableItem 替代 OutputTypeItem

---

## MODIFIED Requirements
无

## REMOVED Requirements

### Requirement: 移除冗余组件
**Reason**: 功能已合并到统一组件
**Migration**:
- `InputVariableItem.vue` → `VariableItem.vue`
- `OutputPropertyItem.vue` → `VariableItem.vue`
- `InputVariableWithSourceItem.vue` → `VariableItemWithSource.vue`
- `OutputVariableItem.vue` → `VariableItemWithSource.vue`
- `OutputTypeItem.vue` → `VariableItem.vue`（通过配置）

---

## 附录：组件整合方案

### 整合前后对比

| 整合前 | 整合后 | 说明 |
|-------|-------|------|
| InputVariableItem.vue | VariableItem.vue | 合并 |
| OutputPropertyItem.vue | VariableItem.vue | 合并 |
| OutputTypeItem.vue | VariableItem.vue | 合并（通过配置） |
| InputVariableWithSourceItem.vue | VariableItemWithSource.vue | 合并 |
| OutputVariableItem.vue | VariableItemWithSource.vue | 合并 |
| VariableItemBase.vue | VariableItemBase.vue | 保持不变 |
| InputVariablesEditor.vue | VariablesEditor.vue | 重命名（可选） |
| OutputVariablesEditor.vue | VariablesEditor.vue | 重命名（可选） |
| OutputPropertiesEditor.vue | PropertiesEditor.vue | 重命名（可选） |
| OutputTypeEditor.vue | TypeEditor.vue | 重命名（可选） |
| InputVariablesDialog.vue | VariablesDialog.vue | 重命名（可选） |

### 整合后组件结构

```
src/components/variables/
├── VariableItemBase.vue       # 基础组件（泛型支持）
├── VariableItem.vue           # 简单变量项（合并后）
├── VariableItemWithSource.vue # 带来源变量项（合并后）
├── VariablesEditor.vue        # 输入变量编辑器
├── OutputVariablesEditor.vue  # 输出变量编辑器
├── PropertiesEditor.vue       # 输出属性编辑器
├── TypeEditor.vue             # 输出类型编辑器
└── VariablesDialog.vue        # 变量配置对话框
```

### 代码行数预估

| 操作 | 预估减少行数 |
|-----|------------|
| 合并 InputVariableItem + OutputPropertyItem | ~40 行 |
| 合并 InputVariableWithSourceItem + OutputVariableItem | ~150 行 |
| 合并 OutputTypeItem | ~30 行 |
| **总计** | **~220 行** |
