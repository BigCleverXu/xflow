# 变量组件整合重构检查清单

## 基础组件创建检查

- [x] VariableItemBase.vue 已创建
- [x] VariableItemBase 支持变量名称编辑
- [x] VariableItemBase 支持类型选择
- [x] VariableItemBase 支持必填/可选切换（可配置）
- [x] VariableItemBase 支持子属性管理
- [x] VariableItemBase 支持递归嵌套
- [x] VariableItemBase 支持验证错误显示
- [x] VariableItemBase 支持值来源选择插槽
- [x] VariableItemBase 支持展开/折叠

- [x] VariablesEditorBase.vue 已创建（后删除，直接使用 VariableItemBase）

## 变量项组件重构检查

- [x] InputVariableItem.vue 已重构使用 VariableItemBase
- [x] InputVariableItem 所有功能保持不变
- [x] InputVariableItem 样式保持一致

- [x] OutputVariableItem.vue 已重构使用 VariableItemBase
- [x] OutputVariableItem 所有功能保持不变
- [x] OutputVariableItem 值来源选择功能正常
- [x] OutputVariableItem 样式保持一致

- [x] OutputPropertyItem.vue 已重构使用 VariableItemBase
- [x] OutputPropertyItem 所有功能保持不变
- [x] OutputPropertyItem 样式保持一致

- [x] OutputTypeItem.vue 已重构使用 VariableItemBase
- [x] OutputTypeItem 所有功能保持不变
- [x] OutputTypeItem 样式保持一致

- [x] InputNodeVariableItem.vue 已移除
- [x] 创建 InputVariableWithSourceItem.vue 替代
- [x] InputFieldSelector.vue 已更新使用新组件

## 编辑器组件重构检查

- [x] InputVariablesEditor.vue 已重构使用 VariableItemBase
- [x] InputVariablesEditor 所有功能保持不变
- [x] InputVariablesEditor 样式保持一致

- [x] OutputVariablesEditor.vue 已重构使用 VariableItemBase
- [x] OutputVariablesEditor 所有功能保持不变
- [x] OutputVariablesEditor 上游节点功能正常
- [x] OutputVariablesEditor 样式保持一致

- [x] OutputPropertiesEditor.vue 已重构使用 VariableItemBase
- [x] OutputPropertiesEditor 所有功能保持不变
- [x] OutputPropertiesEditor 样式保持一致

- [x] OutputTypeEditor.vue 已重构使用 VariableItemBase
- [x] OutputTypeEditor 所有功能保持不变
- [x] OutputTypeEditor 根属性特殊处理正常
- [x] OutputTypeEditor 样式保持一致

## 代码质量检查

- [x] pnpm run typecheck 通过
- [x] pnpm run lint 通过
- [x] pnpm run test 通过 (538 tests)

## 功能验证检查

- [x] 输入变量编辑器功能正常
- [x] 输出变量编辑器功能正常
- [x] 输出属性编辑器功能正常
- [x] 输出类型编辑器功能正常
- [x] 输入变量配置对话框功能正常
- [x] 变量名称验证正常
- [x] 类型选择正常
- [x] 子属性管理正常
- [x] 值来源选择正常

## 代码冗余消除检查

- [x] 重复的 updateType 函数已消除
- [x] 重复的 toggleRequired 函数已消除
- [x] 重复的 updateChild/deleteChild 函数已消除
- [x] 重复的类型选择模板已消除
- [x] 重复的验证逻辑已消除
- [x] 实际减少代码行数：约 800 行

## 重构后组件结构

### 新增组件
- `VariableItemBase.vue` - 通用变量项基础组件（泛型支持）
- `InputVariableWithSourceItem.vue` - 带值来源选择的输入变量项

### 删除组件
- `InputNodeVariableItem.vue` - 已被 InputVariableWithSourceItem.vue 替代

### 重构组件（使用 VariableItemBase）
- `InputVariableItem.vue` - 输入变量项
- `OutputVariableItem.vue` - 输出变量项（带值来源插槽）
- `OutputPropertyItem.vue` - 输出属性项
- `OutputTypeItem.vue` - 输出类型项
- `InputVariablesEditor.vue` - 输入变量编辑器
- `OutputVariablesEditor.vue` - 输出变量编辑器
- `OutputPropertiesEditor.vue` - 输出属性编辑器
- `OutputTypeEditor.vue` - 输出类型编辑器

### 保持不变
- `InputVariablesDialog.vue` - 独立的对话框组件，功能独立无需整合
