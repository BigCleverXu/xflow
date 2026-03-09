# 修复日志显示类型标签和执行时间问题计划

## 问题分析

在 `src/stores/log.ts` 的 `fetchLogsByInstanceId` 函数中，映射日志数据时错误地从 `metadata` 中获取 `category`、`executionTime`、`source`、`traceId`、`tags` 字段，但这些字段在后端实体 `WorkflowExecutionLog` 中是直接字段，不是存储在 `metadata` 中。

**当前错误代码**：
```typescript
logs.value = response.data.data.map(log => ({
  id: log.id,
  timestamp: toTimestamp17(log.logTime),
  level: log.logLevel,
  message: log.message,
  category: log.metadata?.category,        // 错误！应从 log.category 获取
  source: log.metadata?.source,            // 错误！应从 log.source 获取
  traceId: log.metadata?.traceId,          // 错误！应从 log.traceId 获取
  tags: log.metadata?.tags,                // 错误！应从 log.tags 获取
  executionTime: log.metadata?.executionTime, // 错误！应从 log.executionTime 获取
  // ...
}))
```

**后端实体字段**：
- `category` - 直接字段（LogCategory 枚举）
- `executionTime` - 直接字段（number）
- `source` - 直接字段（string）
- `traceId` - 直接字段（string）
- `tags` - 直接字段（string[]）

## 修复步骤

### Step 1: 修复 `src/stores/log.ts` 中的 `fetchLogsByInstanceId` 函数
- 将 `log.metadata?.category` 改为 `log.category`
- 将 `log.metadata?.executionTime` 改为 `log.executionTime`
- 将 `log.metadata?.source` 改为 `log.source`
- 将 `log.metadata?.traceId` 改为 `log.traceId`
- 将 `log.metadata?.tags` 改为 `log.tags`

### Step 2: 检查并修复其他可能存在的类似问题
- 检查 `fetchLogs` 函数
- 检查 `fetchLogsByTraceId` 函数

## 受影响的文件
1. `src/stores/log.ts`
