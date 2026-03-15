# 优化 inputData 记录格式

## Why

HTTP 节点的 inputData 当前格式 `body.userId<-开始节点.userId` 有歧义，不需要记录参数 key。反序列化节点需要确保按照 `{来源节点名称}.{字段路径}` 格式记录。

## What Changes

- 优化 `http-node.executor.ts` - inputData 格式改为简洁的 `{来源节点名称}.{字段路径}`
- 优化 `deserialize-node.executor.ts` - 确保 inputData 格式正确

## Impact

- Affected specs: 节点执行日志的数据来源追溯能力
- Affected code:
  - `backend/src/modules/workflow/executors/nodes/http-node.executor.ts`
  - `backend/src/modules/workflow/executors/nodes/deserialize-node.executor.ts`

## ADDED Requirements

### Requirement: HTTP 节点 inputData 简洁格式

HTTP 节点的 inputData 应使用简洁格式，不包含参数 key 和参数类型前缀。

#### Scenario: bodyParams 引用上游节点
- **WHEN** bodyParams 的 userId 引用了开始节点的 userId 属性
- **THEN** inputData 应记录 `"开始节点.userId": value` 而非 `"body.userId<-开始节点.userId": value`

#### Scenario: 多个参数引用同一节点
- **WHEN** 多个参数引用了同一节点的不同属性
- **THEN** 每个引用单独记录，格式为 `"来源节点名称.属性路径": value`

### Requirement: 反序列化节点 inputData 格式一致性

反序列化节点的 inputData 应统一使用 `{来源节点名称}.{字段路径}` 格式。

#### Scenario: 有字段路径时
- **WHEN** 引用了上游节点的 `data.name` 属性
- **THEN** inputData 应记录 `"上游节点名称.data.name": value`

#### Scenario: 无字段路径时
- **WHEN** 引用了上游节点的整体输出
- **THEN** inputData 应记录 `"上游节点名称": value`

## MODIFIED Requirements

### Requirement: HTTP 节点 inputData 格式

**修改前：**
```typescript
{
  "body.userId<-开始节点.userId": value,
  "header.Authorization<-HTTP请求.token": value,
  "query.page<-分页节点.page": value
}
```

**修改后：**
```typescript
{
  "开始节点.userId": value,
  "HTTP请求.token": value,
  "分页节点.page": value
}
```

## REMOVED Requirements

无移除的需求。
