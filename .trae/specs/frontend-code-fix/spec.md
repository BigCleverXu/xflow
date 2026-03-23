# 前端代码问题修复 Spec

## Why

根据 `frontend-code-analysis-report.md` 分析报告，项目存在以下关键问题需要修复：

1. **重复代码**：约850行可合并的重复代码，主要集中在 http-params、variables 和 rules 组件
2. **性能问题**：JSON.stringify 比较和 stats 多次 filter 直接影响用户体验
3. **复杂度**：11个超大组件需要拆分，5-6层 prop drilling 影响可维护性
4. **冗余实现**：存在 VueUse 可替代的自定义实现

## What Changes

### 一、重复代码修复

#### 1.1 Utils 目录重复

- [ ] 合并 `TYPE_LABELS` 到 `src/utils/node.ts`，删除 `VariableItemBase.vue` 中的重复定义
- [ ] 统一 `generateNodeId` 和 `generateId` 到统一工具函数
- [ ] 合并 `getTypeColor` 和 `getTypeStyle` 为单一导出函数

#### 1.2 Composables 目录重复

- [ ] 将 `useNodeLibrary.ts` 中的 `watchEffect` 替换为更精确的 `watch`

#### 1.3 VueUse 冗余实现替换

- [ ] 使用 `useDebounceFn` 替换 `useNodeLibrary.ts` 中的自定义防抖
- [ ] 使用 `isEqual` from `lodash-es` 替换 `InputVariablesEditor.vue` 中的自定义比较函数
- [ ] 使用 `useEventListener` 替换 `useLogicFlow.ts` 中的自定义事件监听
- [ ] 使用 `useClipboard` 替换自定义剪贴板实现

#### 1.4 Variables 组件重复

- [ ] 合并 `VariableItemWithSource.vue` 与 `VariableItemBase.vue`
- [ ] 创建 `useVariableList` composable 统一变量列表管理
- [ ] 使用 `provide/inject` 解决 prop drilling

#### 1.5 HTTP-Params 组件重复

- [ ] 创建 `ParamsEditorBase` 基础组件
- [ ] `BodyParamsEditor.vue` 使用 `ParamsEditorBase`
- [ ] `AuthParamsEditor.vue` 使用 `ParamsEditorBase`
- [ ] `HeadersEditor.vue` 使用 `ParamsEditorBase`

#### 1.6 Rules 组件重复

- [ ] 创建 `useRuleEditorCommon` composable
- [ ] 提取 `ConditionRuleEditor` 和 `SwitchRuleEditor` 中的公共方法

### 二、性能优化

#### 2.1 高优先级

- [ ] 使用 `lodash-es` 的 `isEqual` 替换 `JSON.stringify` 比较（4个文件）
  - `InputVariablesEditor.vue`
  - `OutputPropertiesEditor.vue`
- [ ] 优化 `stores/log.ts` 中 `stats` computed，从 O(5n) 降至 O(n)

#### 2.2 中优先级

- [ ] 替换 `watchEffect` 为 `watch`（`useNodeLibrary.ts`）
- [ ] 将大型深层响应式对象改用 `shallowRef`（`stores/log.ts`、`WorkflowEditor.vue`）

#### 2.3 低优先级

- [ ] 移除不必要的数组克隆

### 三、复杂度分析与简化

#### 3.1 超大组件拆分 (>300行)

- [ ] `WorkflowEditor.vue` (684行) - 拆分为 `useWorkflowVersion`, `useWorkflowExecution`
- [ ] `MonacoEditor.vue` (649行) - 拆分编辑器状态管理
- [ ] `SwitchRuleEditor.vue` (644行) - 提取规则编辑公共逻辑
- [ ] `HeadersEditor.vue` (611行) - 提取 `useHeadersEditor` composable
- [ ] `AuthParamsEditor.vue` (557行) - 使用 `ParamsEditorBase`
- [ ] `ExecutionDetail.vue` (544行) - 拆分日志显示组件
- [ ] `LogPanel.vue` (543行) - 拆分日志过滤组件
- [ ] `WorkflowList.vue` (487行) - 拆分列表项组件
- [ ] `VariableItemBase.vue` (476行) - 使用 `provide/inject`
- [ ] `ExecutionList.vue` (438行) - 拆分列表项组件
- [ ] `BodyParamsEditor.vue` (433行) - 使用 `ParamsEditorBase`

#### 3.2 Prop Drilling 解决

- [ ] 创建 `stores/nodeContext.ts` 提供节点上下文 store
- [ ] 使用 `provide/inject` 传递 `lf`、`nodeId` 等通用配置

#### 3.3 Props 过多优化

- [ ] `VariableItemBase.vue` 使用 `provide/inject` 传递配置对象

#### 3.4 复杂条件逻辑简化

- [ ] `NodeConfig.vue` 使用白名单模式替代复杂条件判断

## Impact

- Affected specs: 前端代码质量、性能优化、可维护性
- Affected code:
  - `src/components/variables/` 目录
  - `src/components/http-params/` 目录
  - `src/components/rules/` 目录
  - `src/composables/` 目录
  - `src/stores/log.ts`
  - `src/views/WorkflowEditor.vue`
  - 多个超大组件文件

## ADDED Requirements

### Requirement: 代码复用性提升

系统 SHALL 提供可复用的基础组件和 composables，减少重复代码。

### Requirement: 性能优化

系统 SHALL 使用高效的比较和计算方式，避免不必要的性能损耗。

### Requirement: 可维护性改善

系统 SHALL 通过组件拆分、provide/inject 等方式降低复杂度。

## MODIFIED Requirements

### Requirement: 现有组件重构

对识别的重复组件和超大组件进行重构，提高代码质量。

## REMOVED Requirements

### Requirement: 冗余代码删除

**Reason**: 自定义实现与 VueUse 或 lodash-es 功能重复

**Migration**: 统一使用社区标准库替代