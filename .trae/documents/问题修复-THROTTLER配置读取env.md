# 修复 Throttler 配置未读取 .env 文件问题

## 问题描述

当前 `ThrottlerModule` 在 [app.module.ts](file:///Users/jackxu/Desktop/code/vue/workflow/backend/src/app.module.ts) 中使用硬编码值：
- `default`: `ttl: 60000`, `limit: 100`
- `strict`: `ttl: 60000`, `limit: 10`

而 `.env` 文件中配置了：
- `THROTTLER_TTL=60000`
- `THROTTLER_LIMIT=1000`

这些环境变量没有被读取使用。

## 修复方案

修改 `app.module.ts`，使用 `ConfigService` 读取环境变量：

### 具体步骤

1. 在 `ThrottlerModule.forRoot()` 中使用 `process.env` 直接读取环境变量
   - `ttl` 使用 `parseInt(process.env.THROTTLER_TTL) || 60000`
   - `limit` 使用 `parseInt(process.env.THROTTLER_LIMIT) || 100`

2. 由于 `ConfigModule.forRoot({ isGlobal: true })` 已全局加载，`process.env` 可以直接访问到 `.env` 中的变量

### 修改后的代码

```typescript
ThrottlerModule.forRoot([
  {
    name: 'default',
    ttl: parseInt(process.env.THROTTLER_TTL) || 60000,
    limit: parseInt(process.env.THROTTLER_LIMIT) || 100,
  },
  {
    name: 'strict',
    ttl: parseInt(process.env.THROTTLER_TTL) || 60000,
    limit: parseInt(process.env.THROTTLER_STRICT_LIMIT) || 10,
  },
]),
```

### 需确认

`.env` 中是否需要添加 `THROTTLER_STRICT_LIMIT` 环境变量以支持 strict 配置的独立配置？当前 strict 使用与 default 相同的 TTL 和默认 limit 10。

如果用户希望 strict 也从环境变量读取，需要在 `.env` 中添加 `THROTTLER_STRICT_LIMIT=10`。