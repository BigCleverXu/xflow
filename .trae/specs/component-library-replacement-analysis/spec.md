# 组件库替换分析规范

## Why
项目当前存在部分手动实现的 UI 组件，这些组件可以用 shadcn-vue 或 reka-ui 提供的现有组件替换，以减少维护成本、提高一致性、增强可访问性，并获得更多内置功能。

## What Changes
- 识别所有可替换的手动实现组件
- 评估每个替换的收益和风险
- 提供具体的替换方案和集成要求

## Impact
- Affected specs: 组件库使用规范
- Affected code: `src/components/` 下的多个业务组件

---

## ADDED Requirements

### Requirement: EdgeContextMenu 组件替换

#### 背景
当前 `EdgeContextMenu.vue` 是手动实现的右键菜单组件，使用 Teleport 和自定义定位逻辑。

#### 当前实现位置
- 文件路径: [src/components/EdgeContextMenu.vue](file:///d:/self/test-node-red/src/components/EdgeContextMenu.vue)

#### 可替换组件
**reka-ui ContextMenu**

#### 收益分析
| 维度 | 当前状态 | 替换后 |
|------|----------|--------|
| 代码量 | ~70行（含样式） | ~30行 |
| 可访问性 | 手动处理 | WAI-ARIA 合规，自动键盘导航 |
| 定位逻辑 | 手动计算 | 自动定位，自动边界检测 |
| 动画 | 手动CSS | 内置动画 |
| 维护成本 | 高 | 低 |

#### 集成要求
1. 安装依赖: reka-ui 已安装（^2.8.0）
2. 创建 `src/components/ui/context-menu/` 目录
3. 实现 ContextMenu 包装组件
4. 更新 EdgeContextMenu 使用新组件

---

### Requirement: ValueSourceSelector 级联选择器优化

#### 背景
当前 `ValueSourceSelector.vue` 实现了自定义的级联选择器（Cascader），使用 Popover 和手动状态管理。

#### 当前实现位置
- 文件路径: [src/components/ValueSourceSelector.vue](file:///d:/self/test-node-red/src/components/ValueSourceSelector.vue)

#### 可替换组件
**reka-ui Combobox + 自定义渲染**

#### 收益分析
| 维度 | 当前状态 | 替换后 |
|------|----------|--------|
| 搜索功能 | 无 | 内置过滤和搜索 |
| 键盘导航 | 部分 | 完整支持 |
| 可访问性 | 基础 | WAI-ARIA 合规 |
| 代码复杂度 | 高（~320行） | 中等（~200行） |

#### 建议
保留当前实现但增强可访问性，或考虑使用 reka-ui Combobox 作为基础重构。

---

### Requirement: 可折叠嵌套列表组件优化

#### 背景
以下组件实现了类似的嵌套可折叠列表结构：
- `InputVariableItem.vue`
- `OutputVariableItem.vue`
- `OutputPropertyItem.vue`

#### 当前实现位置
- [src/components/InputVariableItem.vue](file:///d:/self/test-node-red/src/components/InputVariableItem.vue)
- [src/components/OutputVariableItem.vue](file:///d:/self/test-node-red/src/components/OutputVariableItem.vue)
- [src/components/OutputPropertyItem.vue](file:///d:/self/test-node-red/src/components/OutputPropertyItem.vue)

#### 可替换组件
**reka-ui Collapsible**

#### 收益分析
| 维度 | 当前状态 | 替换后 |
|------|----------|--------|
| 展开/折叠逻辑 | 手动 ref 管理 | 声明式 API |
| 动画 | 无 | 内置动画支持 |
| 可访问性 | 基础 | WAI-ARIA 合规 |
| 代码重复 | 三个组件重复逻辑 | 统一使用 Collapsible |

#### 集成要求
1. 创建 `src/components/ui/collapsible/` 目录
2. 实现 Collapsible 包装组件
3. 重构三个 Item 组件使用 Collapsible

---

### Requirement: 表格行内编辑组件优化

#### 背景
以下组件使用 Table 组件实现行内编辑：
- `HeadersEditor.vue`
- `BodyParamsEditor.vue`
- `AuthParamsEditor.vue`

#### 当前实现位置
- [src/components/HeadersEditor.vue](file:///d:/self/test-node-red/src/components/HeadersEditor.vue)
- [src/components/BodyParamsEditor.vue](file:///d:/self/test-node-red/src/components/BodyParamsEditor.vue)
- [src/components/AuthParamsEditor.vue](file:///d:/self/test-node-red/src/components/AuthParamsEditor.vue)

#### 现状评估
这些组件已正确使用 `src/components/ui/table/` 组件，实现良好。

#### 建议
无需替换，但可考虑：
1. 提取公共的 `EditableTable` 组件减少重复
2. 添加 reka-ui `Sortable` 支持行拖拽排序

---

### Requirement: 条件规则编辑器优化

#### 背景
`ConditionRuleEditor.vue` 和 `SwitchRuleEditor.vue` 实现了复杂的条件规则编辑功能。

#### 当前实现位置
- [src/components/ConditionRuleEditor.vue](file:///d:/self/test-node-red/src/components/ConditionRuleEditor.vue)
- [src/components/SwitchRuleEditor.vue](file:///d:/self/test-node-red/src/components/SwitchRuleEditor.vue)

#### 可替换组件
**reka-ui Combobox + Popover**

#### 建议
当前实现功能完整，建议：
1. 增强可访问性（aria-label, aria-describedby）
2. 考虑使用 reka-ui `TagsInput` 显示已选条件

---

### Requirement: 日志面板虚拟滚动优化

#### 背景
`LogPanel.vue` 手动实现了虚拟滚动以提高性能。

#### 当前实现位置
- [src/components/LogPanel.vue](file:///d:/self/test-node-red/src/components/LogPanel.vue)

#### 现状评估
当前虚拟滚动实现质量较高，包含：
- 动态高度计算
- ResizeObserver 监听
- 缓冲区优化

#### 建议
保持当前实现，可考虑：
1. 使用 `@tanstack/vue-virtual` 简化实现
2. 或使用 reka-ui 的 Virtualizer（如果可用）

---

## MODIFIED Requirements

### Requirement: UI 组件库扩展

当前 `src/components/ui/` 目录已包含以下组件：
- accordion, alert, alert-dialog, button, dialog
- input, label, popover, select, sheet
- switch, table, textarea, tooltip, monaco-editor

#### 建议新增组件
1. **context-menu** - 用于 EdgeContextMenu 替换
2. **collapsible** - 用于嵌套列表折叠
3. **combobox** - 用于增强选择器
4. **tabs** - 用于未来可能的标签页需求
5. **badge** - 用于状态标签显示

---

## REMOVED Requirements

无移除的需求。

---

## 优先级排序

### 高优先级（推荐立即实施）
1. **ContextMenu 替换** - 收益明显，风险低
2. **Collapsible 集成** - 减少代码重复，增强可访问性

### 中优先级（建议后续实施）
3. **Combobox 增强** - 改善用户体验
4. **公共 EditableTable 提取** - 减少代码重复

### 低优先级（可选优化）
5. **虚拟滚动库替换** - 当前实现已足够
6. **TagsInput 集成** - 增强条件编辑器

---

## 风险评估

| 替换项 | 风险等级 | 说明 |
|--------|----------|------|
| ContextMenu | 低 | 功能简单，API 兼容性好 |
| Collapsible | 低 | 可渐进式迁移 |
| Combobox | 中 | 需要适配现有数据结构 |
| EditableTable | 中 | 涉及多个组件重构 |
