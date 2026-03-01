# HTTP节点鉴权机制设计规格

## Why
当前HTTP请求节点缺少内置的认证授权机制，用户需要手动配置请求头来添加认证信息。这种方式不够灵活，且缺乏统一的鉴权策略管理。为了提供更安全、更灵活的HTTP请求认证能力，需要设计一个统一的鉴权框架。

## What Changes
- 新增鉴权配置模块（AuthenticationConfig）
- 支持从query参数或HTTP header获取鉴权信息
- 支持Bearer Token标准格式（"Bearer \<token\>"）
- 支持自定义鉴权key名称配置
- 实现鉴权优先级策略（header > query）
- 提供统一的鉴权错误响应格式
- 设计可扩展的鉴权provider架构

## Impact
- Affected specs: HTTP请求节点功能增强
- Affected code: 
  - `src/nodes/executors/nodes/httpRequestNode.ts` - 添加鉴权逻辑
  - `src/config/nodeConfigSchemas.ts` - 添加鉴权配置Schema
  - `src/nodes/types.ts` - 添加鉴权类型定义
  - 新增 `src/nodes/auth/` 目录 - 鉴权模块

---

## ADDED Requirements

### Requirement: 鉴权配置选项
系统 SHALL 支持在HTTP请求节点配置中设置鉴权参数，包括：
- 鉴权类型（authType）：无鉴权 / Bearer Token / 自定义
- 鉴权来源（authSource）：query / header
- 自定义key名称（authKey）：用户可指定的query参数名或header名称
- Token来源（tokenSource）：固定值 / 变量引用

#### Scenario: 配置Bearer Token鉴权
- **GIVEN** 用户在HTTP请求节点配置中选择"鉴权类型"为"Bearer Token"，"鉴权来源"为"header"，"鉴权key名称"为"Authorization"
- **WHEN** 节点执行时
- **THEN** 系统自动在请求头中添加 `Authorization: Bearer <token>` 格式

#### Scenario: 使用自定义key名称
- **GIVEN** 用户配置"鉴权key名称"为"X-Auth-Token"，"token来源"为变量引用"{{nodeId.token}}"
- **WHEN** 节点执行时
- **THEN** 系统从指定变量获取token值，并添加到对应的header或query中

### Requirement: 鉴权优先级策略
当query参数和HTTP header同时存在鉴权信息时，系统 SHALL 按以下优先级处理：
- 优先级1：HTTP header中的鉴权信息
- 优先级2：query参数中的鉴权信息
- **BREAKING**: 旧版本中同时存在时的行为未定义，新版本明确定义为header优先

#### Scenario: header和query同时存在
- **GIVEN** 请求同时包含 `Authorization: Bearer token1` 和 `?access_token=token2`
- **WHEN** 节点执行时
- **THEN** 系统优先使用header中的token1进行鉴权

### Requirement: 鉴权失败错误响应
当鉴权失败时，系统 SHALL 返回统一的错误响应格式：
```typescript
interface AuthErrorResponse {
  success: false
  error: {
    code: 'AUTH_ERROR' | 'AUTH_MISSING' | 'AUTH_INVALID' | 'AUTH_EXPIRED'
    message: string
    details?: Record<string, any>
  }
}
```

#### Scenario: 缺少鉴权信息
- **GIVEN** 节点配置了需要鉴权，但请求中不包含任何鉴权信息
- **WHEN** 节点执行时
- **THEN** 返回错误码 `AUTH_MISSING`，消息描述"缺少鉴权信息"

#### Scenario: 鉴权信息无效
- **GIVEN** 鉴权信息格式不正确（如Bearer Token格式错误）
- **WHEN** 节点执行时
- **THEN** 返回错误码 `AUTH_INVALID`，消息描述"鉴权信息格式无效"

### Requirement: 安全性要求
系统 SHALL 满足以下安全要求：
- Token不应在日志中明文输出
- 防止常见的重放攻击（通过时间戳或nonce）
- 支持HTTPS强制
- 敏感配置信息应加密存储

#### Scenario: 敏感信息保护
- **GIVEN** 用户配置了固定token值
- **WHEN** 日志记录请求详情时
- **THEN** 自动将token值脱敏显示为 `***`

### Requirement: 可扩展鉴权架构
系统 SHALL 提供扩展接口，便于未来添加新的鉴权方式：
- 定义鉴权Provider接口
- 支持注册自定义鉴权Provider
- 内置支持：Bearer Token、API Key、Basic Auth

#### Scenario: 注册自定义鉴权Provider
- **GIVEN** 开发者实现了自定义AuthProvider接口
- **WHEN** 调用 `registerAuthProvider('custom', provider)` 注册
- **THEN** 用户可在节点配置中选择"custom"鉴权类型

---

## MODIFIED Requirements

### Requirement: HTTP请求节点配置
**现有需求**：HTTP请求节点支持GET/POST/PUT/DELETE/PATCH方法
**修改后**：增加鉴权配置区域，支持上述鉴权功能

---

## REMOVED Requirements

### Requirement: 无
当前版本不删除任何现有功能。
