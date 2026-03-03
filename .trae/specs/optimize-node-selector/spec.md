# 节点属性选择器优化 Spec

## Why
当前节点属性选择器存在两个用户体验问题：
1. 当用户直接选择特定节点时，"整个节点输出"选项与直接选择节点功能重复，造成界面冗余
2. 逻辑节点（条件判断、开关）的输出选项出现在选择器中，但这些节点主要用于流程控制，其输出不适合作为数据源

## What Changes
- 优化 `buildCascaderOptions` 函数，在第一层级隐藏"整个节点输出"选项
- 在 `useUpstreamNodes` 中过滤掉逻辑节点类型（`condition-logic`、`switch-logic`）
- 更新相关单元测试用例

## Impact
- Affected specs: 上游节点选择功能
- Affected code: 
  - `src/composables/useUpstreamNodes.ts`
  - `src/composables/test/useUpstreamNodes.test.ts`
  - `src/components/test/UpstreamNodeSelector.test.ts`

## ADDED Requirements

### Requirement: 隐藏冗余的"整个节点输出"选项
系统 SHALL 在节点属性选择器的第一层级隐藏"整个节点输出"选项，因为用户可以直接选择节点本身来获取整个节点输出。

#### Scenario: 第一层级不显示"整个节点输出"
- **WHEN** 用户打开节点属性选择器，看到节点列表（第一层级）
- **THEN** 每个节点的子选项中不包含"整个节点输出"选项
- **AND** 用户点击节点名称直接选择该节点的完整输出

#### Scenario: 嵌套对象仍显示"(对象本身)"选项
- **WHEN** 用户展开某个节点的对象类型属性
- **THEN** 该对象属性的子选项中仍包含"(对象本身)"选项
- **AND** 用户可以选择对象属性本身或其子属性

### Requirement: 排除逻辑节点输出
系统 SHALL 从节点属性选择器的可选项列表中排除逻辑节点的输出。

#### Scenario: 条件判断节点不显示在选择器中
- **WHEN** 上游节点中包含 `condition-logic` 类型的节点
- **THEN** 该节点不出现在节点属性选择器的可选列表中

#### Scenario: 开关节点不显示在选择器中
- **WHEN** 上游节点中包含 `switch-logic` 类型的节点
- **THEN** 该节点不出现在节点属性选择器的可选列表中

#### Scenario: 其他类型节点正常显示
- **WHEN** 上游节点中包含 HTTP 请求、函数、开始节点等非逻辑节点
- **THEN** 这些节点正常显示在节点属性选择器的可选列表中

## MODIFIED Requirements

### Requirement: buildCascaderOptions 函数修改
函数 SHALL 不再为每个节点添加"整个节点输出"作为第一个子选项，因为用户可以直接选择节点本身。

### Requirement: useUpstreamNodes composable 修改
composable SHALL 在获取上游节点列表时过滤掉逻辑节点类型（`condition-logic`、`switch-logic`）。

## REMOVED Requirements

### Requirement: 无
本次优化不涉及功能删除，仅优化用户体验。
