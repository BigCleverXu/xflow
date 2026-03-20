# 修改 request_params 类型为 JSON Spec

## Why
当前 `request_params` 存储为 Text 类型并限制 2000 字符，但实际业务场景中请求参数可能超过这个限制，导致数据被截断丢失。

## What Changes
- 将 `request_params` 和 `response_summary` 字段类型从 `String` 改为 `Json`
- Prisma schema 中使用 `@db.Json` 或直接 `Json` 类型
- 实体类中类型从 `string` 改为 `Record<string, any>`
- 移除截断逻辑，直接保存完整的 JSON 对象

## Impact
- Affected specs: 操作日志记录功能
- Affected code:
  - `backend/prisma/schema.prisma` - 修改字段类型
  - `backend/src/modules/operate-log/entities/operate-log.entity.ts` - 修改实体类型
  - `backend/src/common/aspect/operate-log.aspect.ts` - 移除截断逻辑
  - `backend/src/modules/operate-log/operate-log.service.ts` - 修改数据写入逻辑

## Technical Design

### 当前实现
```prisma
requestParams String? @map("request_params") @db.Text
responseSummary String? @map("response_summary") @db.Text
```

```typescript
log.requestParams = this.truncate(JSON.stringify(requestParams), 2000)
```

### 修改后实现
```prisma
requestParams Json? @map("request_params")
responseSummary Json? @map("response_summary")
```

```typescript
log.requestParams = requestParams
log.responseSummary = responseBody
```

## 实现步骤
1. 修改 Prisma schema，将 requestParams 和 responseSummary 改为 Json 类型
2. 修改 OperateLog 实体类，类型从 string 改为 Record<string, any>
3. 修改 OperateLogAspect，直接传递对象而不是 JSON 字符串
4. 修改 OperateLogService，适配 Json 类型的数据写入
5. 执行 prisma generate 生成新客户端
