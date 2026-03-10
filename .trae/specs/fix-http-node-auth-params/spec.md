# 修复HTTP请求节点鉴权参数解析问题 Spec

## Why

当前后端 HTTP 请求节点执行器 (`backend/src/modules/workflow/executors/nodes/http-node.executor.ts`) 缺少鉴权参数 (`authParams`) 的解析逻辑，导致：
1. 后端执行工作流时无法正确处理 Header 位置的鉴权参数（如 `Authorization`）
2. 后端执行工作流时无法正确处理 Query 位置的鉴权参数（如 URL 查询字符串中的 `api_key`）
3. 前端与后端行为不一致，前端已实现完整的鉴权参数解析，但后端缺失

## What Changes

- 在后端 HTTP 节点执行器中添加 `authParams` 参数的解构
- 实现 Header 位置鉴权参数的解析逻辑，将鉴权参数添加到请求头
- 实现 Query 位置鉴权参数的解析逻辑，将鉴权参数添加到 URL 查询字符串
- 支持固定值和动态值（从其他节点输出获取）两种值来源
- 开发全面的单元测试用例，覆盖正常情况、边界条件及异常场景

## Impact

- Affected specs: HTTP请求节点执行逻辑
- Affected code:
  - `backend/src/modules/workflow/executors/nodes/http-node.executor.ts`
  - `backend/src/modules/workflow/executors/nodes/http-node.executor.spec.ts`

## ADDED Requirements

### Requirement: 后端HTTP节点支持鉴权参数解析

后端 HTTP 节点执行器 SHALL 支持从 `properties.authParams` 中解析鉴权参数，并根据 `location` 字段将参数添加到正确的位置。

#### Scenario: Header位置鉴权参数解析
- **WHEN** `authParams` 包含 `location: 'header'` 的参数
- **THEN** 该参数应被添加到 HTTP 请求头中

#### Scenario: Query位置鉴权参数解析
- **WHEN** `authParams` 包含 `location: 'query'` 的参数
- **THEN** 该参数应被添加到 URL 查询字符串中

### Requirement: 鉴权参数支持固定值和动态值

后端 HTTP 节点执行器 SHALL 支持两种值来源：
1. **固定值 (`valueType: 'fixed'`)**: 直接使用 `fixedValue` 字段的值
2. **动态值 (`valueType: 'node'`)**: 从其他节点的输出中获取值

#### Scenario: 固定值鉴权参数
- **WHEN** 鉴权参数的 `valueType` 为 `'fixed'`
- **THEN** 使用 `fixedValue` 作为参数值

#### Scenario: 动态值鉴权参数
- **WHEN** 鉴权参数的 `valueType` 为 `'node'` 且指定了 `sourceNodeId`
- **THEN** 从 `outputCache` 中获取对应节点的输出值
- **AND** 如果指定了 `sourceFieldPath`，则从输出对象中提取嵌套属性值

### Requirement: 鉴权参数支持变量引用解析

后端 HTTP 节点执行器 SHALL 支持在固定值中使用 `{{nodeId.fieldPath}}` 语法引用其他节点的输出值。

#### Scenario: 固定值中的变量引用
- **WHEN** `fixedValue` 包含 `{{nodeId.fieldPath}}` 格式的变量引用
- **THEN** 应解析并替换为对应节点输出的实际值

### Requirement: 单元测试覆盖

后端 HTTP 节点执行器 SHALL 包含全面的单元测试，覆盖以下场景：

#### Scenario: Header位置鉴权参数测试
- **WHEN** 执行包含 Header 位置鉴权参数的 HTTP 请求
- **THEN** 验证请求头中包含正确的鉴权参数

#### Scenario: Query位置鉴权参数测试
- **WHEN** 执行包含 Query 位置鉴权参数的 HTTP 请求
- **THEN** 验证 URL 查询字符串中包含正确的鉴权参数

#### Scenario: 混合位置鉴权参数测试
- **WHEN** 同时包含 Header 和 Query 位置的鉴权参数
- **THEN** 验证两种位置的参数都被正确处理

#### Scenario: 动态值鉴权参数测试
- **WHEN** 鉴权参数使用动态值来源
- **THEN** 验证从节点输出中正确获取值

#### Scenario: 变量引用解析测试
- **WHEN** 固定值中包含变量引用
- **THEN** 验证变量引用被正确解析

#### Scenario: 边界条件测试
- **WHEN** 鉴权参数为空数组或 undefined
- **THEN** HTTP 请求应正常执行，不受影响

#### Scenario: 异常场景测试
- **WHEN** 动态值来源的节点不存在或属性路径无效
- **THEN** 应记录警告日志并使用空字符串作为值

## MODIFIED Requirements

### Requirement: HTTP节点执行器参数解构

后端 HTTP 节点执行器 SHALL 在参数解构时包含 `authParams`：

**修改前**:
```typescript
const {
  method = 'GET',
  url: rawUrl = HTTP_DEFAULTS.url,
  headers = '{}',
  timeout = HTTP_DEFAULTS.timeout,
  bodyParams,
  headerParams,
} = properties;
```

**修改后**:
```typescript
const {
  method = 'GET',
  url: rawUrl = HTTP_DEFAULTS.url,
  headers = '{}',
  timeout = HTTP_DEFAULTS.timeout,
  bodyParams,
  headerParams,
  authParams,
} = properties;
```

## REMOVED Requirements

无移除的需求。
