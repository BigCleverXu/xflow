# 后端安全配置维护指南

## 概述

本文档描述后端系统的安全配置和维护指南，确保系统符合OWASP安全最佳实践。

## 已实施的安全措施

### 1. HTTP安全头部

系统使用 `helmet` 中间件自动设置多种HTTP安全头部：

| 头部 | 值 | 作用 |
|------|-----|------|
| Content-Security-Policy | default-src 'self' | 防止XSS和数据注入攻击 |
| X-Content-Type-Options | nosniff | 防止MIME类型 sniffing |
| X-Frame-Options | DENY | 防止点击劫持攻击 |
| X-XSS-Protection | 1; mode=block | XSS过滤器 |
| Referrer-Policy | strict-origin-when-cross-origin | 控制引用来源信息 |

手动设置的额外头部（在 `src/main.ts` 中）：

```typescript
res.setHeader('Cache-Control', 'no-store');
res.setHeader('X-Content-Type-Options', 'nosniff');
res.setHeader('X-Frame-Options', 'DENY');
res.setHeader('X-XSS-Protection', '1; mode=block');
res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
```

### 2. 输入验证与过滤

#### ValidationPipe 配置

```typescript
new ValidationPipe({
  whitelist: true,           // 剥离非白名单属性
  forbidNonWhitelisted: true, // 拒绝包含非白名单属性的请求
  transform: true,           // 自动类型转换
})
```

#### HTML转义服务 (SanitizationService)

位置: `src/common/services/sanitization.service.ts`

提供的功能：
- `sanitize()` - 对字符串和对象进行HTML净化
- `sanitizeHtml()` - 对富文本HTML进行净化
- `escapeHtml()` - 转义HTML特殊字符
- `stripHtml()` - 移除所有HTML标签

### 3. SQL注入防护

系统使用 **Prisma ORM** 进行所有数据库操作，确保：
- 所有查询使用参数化查询
- 禁止原始SQL拼接
- PrismaService 封装了软删除等安全查询方法

关键代码位置：
- `src/prisma/prisma.service.ts` - 数据库服务
- `src/prisma/prisma.module.ts` - 数据库模块

### 4. 请求频率限制

使用 `@nestjs/throttler` 实现请求限流：

| 策略 | TTL | 限制 | 用途 |
|------|-----|------|------|
| default | 60秒 | 100请求/分钟 | 全局默认 |
| strict | 60秒 | 10请求/分钟 | 敏感操作 |

使用方式：

```typescript
// 在控制器或方法上使用
@Throttle({ default: { limit: 10, ttl: 60000 } })
async sensitiveOperation() {}

// 或使用装饰器
@StrictRateLimit()
async login() {}
```

### 5. CSRF防护

CSRF中间件位置: `src/common/middleware/csrf.middleware.ts`

- GET请求生成CSRF token并设置到Cookie
- POST/PUT/DELETE请求验证CSRF token
- Token有效期1小时

### 6. 敏感数据保护

#### SecurityInterceptor

位置: `src/common/interceptors/security.interceptor.ts`

自动屏蔽响应中的敏感字段：
- password
- secret
- token
- api_key
- authorization
- credential
- private_key

#### 异常过滤器安全

- `AllExceptionsFilter` - 生产环境不泄露堆栈跟踪
- `HttpExceptionFilter` - 添加安全响应头

### 7. 安全Lint规则

ESLint配置（`.eslintrc.js`）包含：

```javascript
'no-eval': 'error',        // 禁止eval()
'no-implied-eval': 'error', // 禁止隐式eval
```

运行安全检查：

```bash
pnpm run lint:security
```

## 环境变量配置

### 必需的安全配置

```bash
# 环境
NODE_ENV="production"  # 生产环境必须设置为production

# CORS（生产环境应指定具体域名）
CORS_ORIGIN="https://your-domain.com"

# Session密钥（生产环境必须设置强密钥）
SESSION_SECRET="your-very-secure-secret-key-min-32-chars"
```

### 可选配置

```bash
# 限流覆盖
THROTTLER_TTL=60000
THROTTLER_LIMIT=100
```

## 安全测试检查清单

### 定期执行的安全检查

- [ ] 运行 `pnpm run lint` 确保代码通过lint检查
- [ ] 运行 `pnpm test` 确保所有测试通过
- [ ] 检查日志中是否有异常的安全警告
- [ ] 验证CSP头部配置是否正确

### 渗透测试要点

1. **XSS测试**
   - 注入 `<script>alert('XSS')</script>` 到输入字段
   - 注入 `<img src=x onerror=alert('XSS')>`

2. **SQL注入测试**
   - 在搜索字段输入 `' OR '1'='1`
   - 验证返回空结果或错误

3. **CSRF测试**
   - 从第三方站点发起POST请求
   - 验证被403拦截

4. **限流测试**
   - 快速发送100+请求
   - 验证返回429状态码

## 依赖安全

### 关键安全依赖

| 依赖 | 版本 | 用途 |
|------|------|------|
| helmet | ^7.1.0 | HTTP安全头部 |
| @nestjs/throttler | ^6.0.0 | 请求限流 |
| dompurify | ^3.0.0 | HTML净化 |
| jsdom | ^24.0.0 | DOMPurify依赖 |

### 安全更新

定期检查并更新依赖：

```bash
# 检查可更新依赖
pnpm outdated

# 更新依赖
pnpm update

# 更新到新版本
pnpm add <package>@latest
```

## 事件响应

当发现安全漏洞时：

1. **立即响应**
   - 隔离受影响系统
   - 评估漏洞影响范围

2. **修复**
   - 使用本指南中的对应措施修复
   - 更新相关依赖到安全版本

3. **验证**
   - 运行所有测试
   - 执行渗透测试验证修复

4. **记录**
   - 文档化漏洞和修复方案
   - 更新本指南如有新措施

## 联系方式

如发现安全问题，请联系安全团队。
