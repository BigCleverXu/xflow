# Checklist - 后端安全防护策略实施检查清单

## 依赖安装
- [x] helmet 依赖已添加到 package.json
- [x] dompurify 与 jsdom 依赖已添加
- [x] @nestjs/throttler 依赖已添加
- [x] eslint-plugin-security 开发依赖已添加
- [x] 所有依赖安装成功，无版本冲突

## 安全HTTP头部配置
- [x] Helmet 中间件已集成到 main.ts
- [x] Content-Security-Policy 头部已配置
- [x] X-Frame-Options 设置为 DENY
- [x] X-Content-Type-Options 设置为 nosniff
- [x] Strict-Transport-Security (HSTS) 头部已配置
- [x] X-XSS-Protection 头部已配置
- [x] Referrer-Policy 头部已配置

## 请求频率限制
- [x] @nestjs/throttler 模块已集成到 app.module.ts
- [x] 全局限流策略已配置 (100请求/分钟)
- [x] 登录等敏感端点配置了更严格限制 (10请求/分钟)
- [x] 限流返回 429 状态码和 Retry-After 头
- [x] 限流事件已记录日志

## ValidationPipe 增强
- [x] forbidNonWhitelisted: true 已配置
- [x] transform: true 保持启用
- [x] whitelist: true 保持启用
- [x] 未知字段请求被正确拒绝

## 输入数据HTML转义
- [x] SanitizationService 已创建并封装 DOMPurify
- [x] 全局转义拦截器已创建
- [x] 字符串类型输入应用了转义处理
- [x] XSS payload 测试被正确转义或拒绝

## 异常过滤器安全增强
- [x] AllExceptionsFilter 不再泄露堆栈跟踪
- [x] HttpExceptionFilter 添加了安全响应头
- [x] 生产环境错误响应不包含敏感路径信息
- [x] 错误日志包含请求ID便于追踪

## CSRF 防护
- [x] CSRF 中间件已创建
- [x] POST/PUT/DELETE 请求需要 CSRF token
- [x] Cookie 中正确设置 CSRF token
- [x] 第三方站点请求被正确拦截 (403)

## 安全 Lint 规则
- [x] eslint-plugin-security 已配置到 .eslintrc.js
- [x] 安全规则（如 no-eval、no-implied-eval）已启用
- [x] pnpm run lint:security 脚本已添加到 package.json
- [x] 现有代码通过安全规则检查

## 安全配置文档
- [x] SECURITY.md 已创建，包含安全配置说明
- [x] .env.example 已更新，包含安全相关环境变量
- [x] 安全测试检查清单已建立
