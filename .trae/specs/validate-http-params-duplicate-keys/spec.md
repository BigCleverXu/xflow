# HTTP请求参数键名重复检测功能 Spec

## Why
当前 HTTP 请求节点的请求头和请求体参数编辑器虽然有内部的重复检测提示，但没有在 NodeConfig.vue 中阻止保存，用户仍可以保存存在重复键名的配置，导致数据冲突。

## What Changes
- 在 `useNodeConfig.ts` 中添加请求头和请求体参数的重复检测逻辑
- 在 `NodeConfig.vue` 中使用检测结果阻止保存并显示警告提示

## Impact
- Affected specs: HTTP请求节点配置
- Affected code:
  - `src/composables/useNodeConfig.ts`
  - `src/components/NodeConfig.vue`

## ADDED Requirements

### Requirement: HTTP请求头键名重复检测
系统 SHALL 在用户配置HTTP请求头时检测是否存在重复的键名。

#### Scenario: 检测到重复请求头键名
- **WHEN** 用户在HTTP请求节点中配置了重复的请求头键名
- **THEN** 系统应在请求头编辑器区域下方显示红色警告提示
- **AND** 保存按钮应被禁用

### Requirement: HTTP请求体参数键名重复检测
系统 SHALL 在用户配置HTTP请求体参数时检测是否存在重复的键名。

#### Scenario: 检测到重复请求体参数键名
- **WHEN** 用户在HTTP请求节点中配置了重复的请求体参数键名
- **THEN** 系统应在请求体参数编辑器区域下方显示红色警告提示
- **AND** 保存按钮应被禁用

### Requirement: 重复键名阻止保存
系统 SHALL 在存在重复键名时阻止HTTP请求节点配置保存。

#### Scenario: 存在重复键名时保存
- **WHEN** 用户尝试保存HTTP请求节点配置
- **AND** 存在重复的请求头键名或请求体参数键名
- **THEN** 系统应阻止保存操作
- **AND** 显示错误提示 "存在重复的键名，请修正后再保存"
