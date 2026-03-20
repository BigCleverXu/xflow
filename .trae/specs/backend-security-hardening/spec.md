# 后端安全防护策略规范

## Why

当前后端系统面临XSS注入、SQL注入、CSRF攻击、请求频率滥用等多重安全威胁。现有的防护措施仅包含基础输入验证，缺乏完整的纵深防御体系。需要建立全面的安全防护策略，确保系统符合OWASP安全最佳实践，保护用户数据和系统完整性。

## What Changes

### 1. XSS攻击防护
- 引入 `helmet` 中间件设置安全的HTTP安全头部
- 配置 Content-Security-Policy (CSP) 头部防止XSS注入
- 实现输入数据HTML转义处理机制
- 添加DOMPurify库对富文本内容进行净化

### 2. SQL注入防护
- 确保所有数据库操作使用Prisma ORM的参数化查询
- 添加查询参数长度限制
- 实现输入白名单验证机制

### 3. 请求频率限制
- 引入 `@nestjs/throttler` 实现API请求频率限制
- 配置全局默认限制和特定端点限制
- 记录限流事件日志

### 4. CSRF防护
- 配置CSRF token验证机制
- 在Cookie中设置CSRF token
- 实现CSRF中间件验证

### 5. 敏感数据保护
- 配置敏感字段加密存储机制
- 实现请求/响应日志脱敏
- 添加敏感信息检测过滤器

### 6. 安全头部配置
- X-Content-Type-Options: nosniff
- X-Frame-Options: DENY
- Strict-Transport-Security (HSTS)
- X-XSS-Protection

### 7. 安全测试流程
- 配置 ESLint 安全规则 (eslint-plugin-security)
- 添加静态代码安全分析脚本
- 建立渗透测试检查清单

## Impact

### Affected Capabilities
- 所有HTTP请求的安全头处理
- 用户输入的验证和消毒
- API请求频率控制
- 数据库操作安全性
- 敏感数据保护

### Affected Code
- `src/main.ts` - 安全中间件配置
- `src/app.module.ts` - Throttler模块配置
- `src/common/filters/` - 安全异常过滤器
- `src/common/middleware/` - 新增CSRF和限流中间件
- `src/common/interceptors/` - 响应安全处理拦截器
- `package.json` - 新增安全相关依赖

## ADDED Requirements

### Requirement: XSS防护中间件
系统 SHALL 配置 Helmet 中间件设置安全HTTP头部，CSP策略默认禁止内联脚本执行。

#### Scenario: 恶意脚本注入尝试
- **WHEN** 攻击者尝试通过请求参数注入 `<script>alert('XSS')</script>`
- **THEN** 系统返回400错误，并记录安全警告日志

### Requirement: SQL注入防护
系统 SHALL 确保所有数据库查询通过Prisma ORM的参数化查询执行，禁止原始SQL拼接。

#### Scenario: SQL注入尝试
- **WHEN** 攻击者尝试在搜索参数中输入 `' OR '1'='1`
- **THEN** Prisma ORM将参数作为字面值处理，查询结果为空

### Requirement: 请求频率限制
系统 SHALL 实现基于IP和用户身份的请求频率限制，防止DDoS和暴力破解攻击。

#### Scenario: 超过频率限制
- **WHEN** 客户端在1分钟内发送超过100个请求
- **THEN** 系统返回429 Too Many Requests错误，包含Retry-After头

### Requirement: CSRF防护
系统 SHALL 实现CSRF token验证机制，防止跨站请求伪造攻击。

#### Scenario: CSRF攻击尝试
- **WHEN** 攻击者尝试从第三方站点发起POST请求
- **THEN** 系统检测到CSRF token缺失或无效，返回403 Forbidden

### Requirement: 敏感数据加密
系统 SHALL 对敏感配置字段（如数据库密码、API密钥）实现加密存储。

#### Scenario: 配置信息泄露
- **WHEN** 系统配置文件中包含敏感信息
- **THEN** 使用AES-256-GCM加密存储，运行时解密

## MODIFIED Requirements

### Requirement: ValidationPipe配置
现有ValidationPipe配置SHALL添加 `forbidNonWhitelisted: true` 选项，拒绝未知字段。

### Requirement: 异常过滤器
现有异常过滤器SHALL增加敏感信息过滤，防止堆栈跟踪泄露系统细节。

## REMOVED Requirements

无

## 技术选型说明

| 安全功能 | 推荐库 | 备选方案 |
|---------|--------|---------|
| 安全头部 | helmet | @nestjs/platform-helmet |
| 输入净化 | dompurify + jsdom | validator.escape() |
| 请求限流 | @nestjs/throttler | express-rate-limit |
| CSRF防护 | csurf | @budsec/nest-csurf |
| 安全lint | eslint-plugin-security | sonarqube |

## 安全配置文档结构

实施完成后，应生成以下文档：
- `SECURITY.md` - 安全配置维护指南
- `.env.example` - 环境变量安全配置示例
