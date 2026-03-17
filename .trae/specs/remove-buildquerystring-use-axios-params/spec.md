# 移除 buildQueryString 使用 axios params 替代

## Why

项目已迁移到 axios，axios 内置支持通过 `params` 选项自动序列化 URL 查询参数。当前手动构建查询字符串的 `buildQueryString` 函数是多余的，增加了不必要的代码复杂度。

## What Changes

- 删除 `src/api/utils.ts` 文件
- 更新所有使用 `buildQueryString` 的 API 方法，改用 axios 的 `params` 选项

## Impact

### 受影响的代码
- `src/api/utils.ts` - 删除
- `src/api/workflow.ts` - 更新 `list` 方法
- `src/api/workflow-execution.ts` - 更新 `list` 和 `getLogs` 方法
- `src/api/log.ts` - 更新 `getLogsByInstanceId` 方法

## ADDED Requirements

### Requirement: 使用 axios params 序列化查询参数

系统 SHALL 使用 axios 内置的 `params` 选项处理 URL 查询参数，而不是手动构建查询字符串。

#### Scenario: GET 请求带查询参数
- **WHEN** 调用 API 的 list 方法时传入分页和过滤参数
- **THEN** axios 自动将参数序列化为 URL 查询字符串

#### Scenario: 参数值为空时
- **WHEN** 参数值为 undefined、null 或空字符串
- **THEN** axios 默认会跳过这些参数（与 buildQueryString 行为一致）

## REMOVED Requirements

### Requirement: 手动构建查询字符串

**Reason**: axios 内置 `params` 选项提供相同功能
**Migration**: 将 `buildQueryString(params)` 替换为 `{ params }` 选项

---

## 代码对比

### 重构前
```typescript
import { buildQueryString } from '@/api/utils'

list(params: WorkflowListParams): Promise<ApiResponse<PaginatedResult<Workflow>>> {
  const query = buildQueryString(params)
  return apiClient.get<PaginatedResult<Workflow>>(`/workflow${query}`)
}
```

### 重构后
```typescript
list(params: WorkflowListParams): Promise<ApiResponse<PaginatedResult<Workflow>>> {
  return apiClient.get<PaginatedResult<Workflow>>('/workflow', { params })
}
```

## 注意事项

axios 默认的 `paramsSerializer` 行为与 `buildQueryString` 略有不同：
- `buildQueryString`: 跳过 `undefined`、`null`、`''`
- axios `params`: 默认跳过 `undefined`，但保留 `null` 和 `''`

如需保持完全一致的行为，可以在 axios 配置中添加自定义 `paramsSerializer`。
