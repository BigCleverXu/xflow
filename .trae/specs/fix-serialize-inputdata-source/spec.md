# 修复序列化节点 inputData 记录来源节点名称

## Why

序列化节点的 inputData 当前使用当前节点名称而不是来源节点名称。这与反序列化节点存在相同的问题：`createNodeLogger(context)` 默认会使用当前节点名称格式化 inputData，而没有使用手动构建的 `logInputData`。

## What Changes

- 修复 `serialize-node.executor.ts` - 禁用默认 inputData 日志，使用手动构建的 logInputData

## Impact

- Affected specs: 序列化节点执行日志的数据来源追溯能力
- Affected code:
  - `backend/src/modules/workflow/executors/nodes/serialize-node.executor.ts`

## ADDED Requirements

### Requirement: 序列化节点 inputData 使用来源节点名称

序列化节点的 inputData 应使用来源节点名称而非当前节点名称。

#### Scenario: 引用上游节点属性
- **WHEN** 序列化节点引用了 HTTP请求节点的 data 属性
- **THEN** inputData 应记录 `"HTTP请求节点.data": value` 而非 `"序列化节点.data": value`

## MODIFIED Requirements

### Requirement: 序列化节点日志配置

**修改前：**
```typescript
const logger = createNodeLogger(context);
// ...
await logger.logSuccess(outputData, '序列化成功', {
  inputDataType,
  outputLength: result.length,
});
```

**修改后：**
```typescript
const logger = createNodeLogger(context, { logInputData: false });
// ...
await logger.logSuccess(outputData, '序列化成功', {
  inputDataType,
  outputLength: result.length,
  inputData: logInputData,
});
```

## REMOVED Requirements

无移除的需求。
