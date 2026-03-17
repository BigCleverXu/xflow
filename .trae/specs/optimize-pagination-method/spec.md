# 分页方法优化 Spec

## Why
当前分页方法使用繁琐，需要手动构建完整的 options 对象，且 `PaginationService` 提供了两个功能重复的方法（`paginate` 和 `paginateWithQuery`），增加了使用复杂度。

## What Changes
- 简化 `PaginationService.paginate()` 方法的调用方式
- 移除冗余的 `paginateWithQuery()` 方法
- 优化 `PaginationHelper` 的 API 设计，提供更简洁的静态方法
- 添加便捷的分页参数解析方法

## Impact
- Affected code:
  - `backend/src/common/services/pagination.service.ts`
  - `backend/src/common/utils/pagination.util.ts`
  - `backend/src/common/interfaces/pagination.interface.ts`
- 返回格式 `PaginatedResult<T>` 保持不变

## ADDED Requirements

### Requirement: 简化的分页调用方式
系统应提供更简洁的分页调用 API，减少样板代码。

#### Scenario: 基础分页调用
- **WHEN** 服务调用 `paginationService.paginate(model, { page, limit })`
- **THEN** 系统返回标准分页结果

#### Scenario: 带 where 条件的分页
- **WHEN** 服务调用 `paginationService.paginate(model, { page, limit, where })`
- **THEN** 系统正确应用 where 条件并返回分页结果

### Requirement: 统一的分页方法
系统应只提供一个统一的分页方法，避免方法重复。

#### Scenario: 使用单一 paginate 方法
- **WHEN** 服务需要分页查询
- **THEN** 只需使用 `paginate()` 方法即可完成所有分页需求

### Requirement: 从查询参数解析分页选项
系统应提供从请求查询参数中快速解析分页选项的方法。

#### Scenario: 从 DTO 解析分页参数
- **WHEN** 控制器接收到分页查询请求
- **THEN** 可通过 `PaginationHelper.fromQuery(query)` 快速获取分页选项

## MODIFIED Requirements

### Requirement: PaginationService.paginate 方法签名优化
原有的 `paginate` 方法签名保持兼容，但内部实现简化。

```typescript
// 优化前
async paginate<T>(model: PrismaDelegate, options: PaginationOptions<any>): Promise<PaginatedResult<T>>

// 优化后 - 保持签名不变，但简化调用
async paginate<T>(model: PrismaDelegate, options?: PaginationOptions<any>): Promise<PaginatedResult<T>>
```

## REMOVED Requirements

### Requirement: paginateWithQuery 方法
**Reason**: 与 `paginate` 方法功能重复，增加维护成本
**Migration**: 所有使用 `paginateWithQuery` 的代码迁移到 `paginate`
