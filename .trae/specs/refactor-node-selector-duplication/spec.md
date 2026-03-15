# 重构节点属性选择器消除代码重复 Spec

## Why
`UpstreamNodeSelector.vue` 和 `ValueSourceSelector.vue` 中存在大量重复的节点属性选择代码，包括级联选择逻辑、UI 模板和辅助函数。这导致代码维护困难，修改时需要在多处同步更新。

## What Changes
- 将 `ValueSourceSelector.vue` 中的节点属性选择部分重构为使用 `UpstreamNodeSelector.vue` 组件
- 移除 `ValueSourceSelector.vue` 中重复的级联选择逻辑代码
- 移除 `ValueSourceSelector.vue` 中重复的辅助函数（`getTypeLabel`、`getTypeLabelClass`），改用 `dataTypeHelpers.ts` 中的函数
- 更新 `UpstreamNodeSelector.vue` 以支持 `allowedDataTypes` 过滤功能

## Impact
- Affected specs: 节点属性选择器
- Affected code:
  - `src/components/ValueSourceSelector.vue`
  - `src/components/UpstreamNodeSelector.vue`

## 重复代码分析

### 1. 计算属性重复

**`currentLevelOptions`** - 两个文件中几乎完全相同：
- `UpstreamNodeSelector.vue` (行 49-65)
- `ValueSourceSelector.vue` (行 76-92)
- `ValueSourceSelector.vue` 还有 `variableCurrentLevelOptions` (行 94-110)，逻辑完全相同

### 2. 函数逻辑重复

**`selectOption` 函数** - 两个文件中逻辑相同：
- `UpstreamNodeSelector.vue` (行 84-104)
- `ValueSourceSelector.vue` (行 252-275)

**`handleOptionClick` 函数** - 两个文件中逻辑相同：
- `UpstreamNodeSelector.vue` (行 78-82)
- `ValueSourceSelector.vue` (行 248-250)

**`goBack` 函数** - 两个文件中逻辑相同：
- `UpstreamNodeSelector.vue` (行 106-110)
- `ValueSourceSelector.vue` (行 244-246)

### 3. 模板结构重复

两个组件都有类似的级联选择器 UI 结构：
- 返回上一级按钮
- 选项列表
- 数据类型标签显示

### 4. 辅助函数重复

`ValueSourceSelector.vue` 中定义了 `getTypeLabel` 和 `getTypeLabelClass` 函数（行 328-354），而 `UpstreamNodeSelector.vue` 已经从 `@/utils/dataTypeHelpers` 导入了类似的功能。

## ADDED Requirements

### Requirement: 组件复用
`ValueSourceSelector.vue` SHALL 使用 `UpstreamNodeSelector.vue` 组件来实现节点属性选择功能，而不是重复实现相同逻辑。

#### Scenario: 节点属性选择
- **WHEN** 用户在 `ValueSourceSelector` 中选择节点属性模式
- **THEN** 应使用 `UpstreamNodeSelector` 组件显示上游节点选择界面

#### Scenario: 变量插入
- **WHEN** 用户在固定值模式下插入变量
- **THEN** 应使用 `UpstreamNodeSelector` 组件显示上游节点选择界面

### Requirement: 数据类型过滤支持
`UpstreamNodeSelector.vue` SHALL 支持通过 `allowedDataTypes` 属性过滤可选的数据类型。

#### Scenario: 过滤数据类型
- **WHEN** 传入 `allowedDataTypes` 属性
- **THEN** 只显示符合指定数据类型的节点属性选项

### Requirement: 辅助函数统一
`ValueSourceSelector.vue` SHALL 使用 `@/utils/dataTypeHelpers` 中的 `getTypeLabel` 和 `getTypeColor` 函数，而不是重新定义。

#### Scenario: 类型标签显示
- **WHEN** 显示数据类型标签
- **THEN** 使用统一的 `getTypeLabel` 和 `getTypeColor` 函数

## MODIFIED Requirements

### Requirement: UpstreamNodeSelector 组件接口
`UpstreamNodeSelector.vue` 组件 SHALL 支持以下属性：
- `open: boolean` - 控制弹出框开关
- `upstreamNodes: UpstreamNode[]` - 上游节点列表
- `activePath?: string[]` - 当前活动路径
- `allowedDataTypes?: DataType[]` - 允许的数据类型过滤（新增）

## REMOVED Requirements

### Requirement: 内联级联选择逻辑
**Reason**: 移至 `UpstreamNodeSelector.vue` 组件统一实现
**Migration**: `ValueSourceSelector.vue` 中的 `currentLevelOptions`、`variableCurrentLevelOptions`、`selectOption`、`handleOptionClick`、`goBack` 等函数将被移除，改用组件方式调用。

### Requirement: 内联辅助函数
**Reason**: 已有统一的 `dataTypeHelpers.ts` 工具函数
**Migration**: `ValueSourceSelector.vue` 中的 `getTypeLabel` 和 `getTypeLabelClass` 函数将被移除，改用导入的工具函数。
