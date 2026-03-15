# 修复反序列化节点 inputData 记录来源节点名称

## Why

反序列化节点的 inputData 当前使用当前节点名称（"反序列化节点.data"）而不是来源节点名称（"HTTP请求节点.data"）。这是因为 `createNodeLogger(context)` 默认会使用当前节点名称格式化 inputData，而没有使用手动构建的 `logInputData`。

## What Changes

- 修复 `deserialize-node.executor.ts` - 禁用默认 inputData 日志，使用手动构建的 logInputData

## Impact

- Affected specs: 反序列化节点执行日志的数据来源追溯能力
- Affected code:
  - `backend/src/modules/workflow/executors/nodes/deserialize-node.executor.ts`

## ADDED Requirements

### Requirement: 反序列化节点 inputData 使用来源节点名称

反序列化节点的 inputData 应使用来源节点名称而非当前节点名称。

#### Scenario: 引用上游节点属性
- **WHEN** 反序列化节点引用了 HTTP请求节点的 data 属性
- **THEN** inputData 应记录 `"HTTP请求节点.data": value` 而非 `"反序列化节点.data": value`

## MODIFIED Requirements

### Requirement: 反序列化节点日志配置

**修改前：**
```typescript
const logger = createNodeLogger(context);
// ...
await logger.logSuccess(outputData, '反序列化成功', {
  inputDataType,
  outputType,
  targetType,
});
```

**修改后：**
```typescript
const logger = createNodeLogger(context, { logInputData: false });
// ...
await logger.logSuccess(outputData, '反序列化成功', {
  inputDataType,
  outputType,
  targetType,
  inputData: logInputData,
});
```

## REMOVED Requirements

无移除的需求。
