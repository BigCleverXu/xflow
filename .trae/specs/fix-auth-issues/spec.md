# HTTP节点鉴权功能修复规格

## Why
当前HTTP节点鉴权功能存在以下问题：
1. 下拉菜单显示对象结构而非中文标签（如 `[object Object]`）
2. 属性引用可能存在未生效的问题
3. API Key鉴权方式需要移除

## What Changes
- 修复下拉菜单选项渲染逻辑，支持对象格式的选项
- 检查并修复属性引用问题
- 移除API Key鉴权相关代码和配置

## Impact
- Affected specs: HTTP请求节点鉴权功能
- Affected code: 
  - `src/components/NodeConfig.vue` - 修复select选项渲染
  - `src/config/nodeConfigSchemas.ts` - 移除API Key选项
  - `src/nodes/auth/AuthProvider.ts` - 移除ApiKeyAuthProvider
  - `src/nodes/types.ts` - 移除apiKey类型
  - `src/nodes/auth/auth.spec.ts` - 移除API Key相关测试

---

## ADDED Requirements

### Requirement: 下拉菜单正确显示中文标签
系统 SHALL 正确渲染select类型的配置字段，支持对象格式的选项（包含value和label属性）。

#### Scenario: 对象格式选项渲染
- **GIVEN** 配置字段options为 `[{value: 'none', label: '无'}, {value: 'bearer', label: 'Bearer Token'}]`
- **WHEN** 用户打开下拉菜单
- **THEN** 显示中文标签"无"、"Bearer Token"，而非 `[object Object]`

#### Scenario: 字符串格式选项兼容
- **GIVEN** 配置字段options为字符串数组 `['GET', 'POST']`
- **WHEN** 用户打开下拉菜单
- **THEN** 正确显示选项值

---

## MODIFIED Requirements

### Requirement: 鉴权类型选项
**现有需求**：支持无鉴权、Bearer Token、API Key、Basic Auth四种类型
**修改后**：仅支持无鉴权、Bearer Token、Basic Auth三种类型，移除API Key

---

## REMOVED Requirements

### Requirement: API Key鉴权方式
**Reason**: 根据用户需求移除API Key鉴权方式
**Migration**: 
- 从nodeConfigSchemas.ts中移除apiKey选项
- 从AuthProvider.ts中移除ApiKeyAuthProvider类
- 从types.ts中移除apiKey类型（保留但不推荐）
- 从测试文件中移除API Key相关测试
