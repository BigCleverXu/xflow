# 鉴权配置表格化改造规格

## Why
当前鉴权配置使用多个独立字段（authType、authSource、authKey、tokenSource、tokenValue、tokenVariable），配置复杂且不够直观。需要改为表格形式配置，参考请求体参数编辑器的交互方式，让用户可以灵活配置多个鉴权参数。

## What Changes
- 新增 `AuthParamsEditor` 组件，支持表格形式配置鉴权参数
- 每行配置包含：键名、值来源选择（固定值/变量引用）、操作按钮
- 移除原有的多个独立鉴权配置字段
- 更新 HTTP 请求节点执行逻辑适配新格式

## Impact
- Affected specs: HTTP请求节点鉴权配置
- Affected code: 
  - `src/components/AuthParamsEditor.vue` - 新增组件
  - `src/config/nodeConfigSchemas.ts` - 更新配置Schema
  - `src/components/NodeConfig.vue` - 支持新编辑器类型
  - `src/nodes/executors/nodes/httpRequestNode.ts` - 适配新配置格式
  - `src/types/model/node.ts` - 添加类型定义

---

## ADDED Requirements

### Requirement: 鉴权参数表格编辑器
系统 SHALL 提供表格形式的鉴权参数配置界面，支持：
- 添加/删除鉴权参数行
- 配置键名（如 Authorization、X-API-Key 等）
- 配置值来源（固定值或变量引用）
- 变量引用支持从上游节点选择输出属性

#### Scenario: 添加鉴权参数
- **GIVEN** 用户在HTTP请求节点配置页面
- **WHEN** 点击"添加鉴权参数"按钮
- **THEN** 新增一行空白鉴权参数配置

#### Scenario: 配置Bearer Token
- **GIVEN** 用户添加一行鉴权参数
- **WHEN** 键名输入"Authorization"，值选择"固定值"，输入"Bearer xxx"
- **THEN** 该鉴权参数配置完成，请求时自动添加到Header

#### Scenario: 变量引用Token
- **GIVEN** 用户配置值来源为"变量引用"
- **WHEN** 选择上游节点的token输出属性
- **THEN** 请求时从该节点输出获取token值

### Requirement: 鉴权参数数据结构
系统 SHALL 定义鉴权参数数据结构：
```typescript
interface AuthParamMapping {
  id: string
  key: string              // Header键名
  valueType: 'fixed' | 'node'
  fixedValue?: string      // 固定值
  sourceNodeId?: string    // 来源节点ID
  sourceFieldPath?: string // 来源字段路径
}
```

---

## MODIFIED Requirements

### Requirement: HTTP请求节点配置Schema
**现有需求**：使用多个独立字段配置鉴权
**修改后**：使用单一的 `authParams` 字段，类型为 `auth-params-editor`

---

## REMOVED Requirements

### Requirement: 独立鉴权配置字段
**Reason**: 改为表格形式配置，更加灵活直观
**Migration**: 
- 移除 `authType`、`authSource`、`authKey`、`tokenSource`、`tokenValue`、`tokenVariable` 字段
- 使用 `authParams` 数组替代
