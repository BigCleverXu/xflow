# 统一接口返回格式规范

## Why

当前系统存在多种接口返回格式不一致的问题：
1. 嵌套数据格式：执行接口返回 `{ code, message, data: { code, message, data } }`，经过拦截器后产生双重嵌套
2. 分页格式不统一：部分使用 `items`，部分使用 `data` 作为列表字段
3. 状态码定义混乱：HTTP 状态码与业务状态码混用，`code: 0` 与 `code: 200` 并存
4. 错误处理机制不统一，错误信息格式各异

这些问题导致前端处理响应时需要针对不同接口编写不同的解析逻辑，增加了维护成本和出错风险。

## What Changes

- 定义统一的顶层响应结构，明确 `code`、`message`、`data` 字段的标准含义
- 规范 `data` 字段的内部结构，统一单对象、列表、分页等场景的格式
- 统一状态码定义，区分业务状态码与 HTTP 状态码
- 统一错误处理机制，创建全局异常过滤器
- 创建响应工具类和装饰器，简化控制器代码
- 改造所有现有接口，消除嵌套数据格式
- **BREAKING**: 修改执行接口的返回格式，移除嵌套的 `code/message/data` 结构

## Impact

- Affected specs: 所有 API 接口
- Affected code:
  - `backend/src/common/interfaces/response.interface.ts`
  - `backend/src/common/interceptors/transform.interceptor.ts`
  - `backend/src/modules/workflow/workflow.controller.ts`
  - `backend/src/modules/workflow-execution/workflow-execution.controller.ts`
  - `backend/src/modules/workflow-version/workflow-version.controller.ts`
  - `backend/src/modules/workflow-snapshot/workflow-snapshot.controller.ts`
  - `backend/src/modules/workflow-execution-log/workflow-execution-log.controller.ts`
  - `backend/src/modules/workflow-status-history/workflow-status-history.controller.ts`
  - `backend/src/modules/workflow/dto/execute-workflow.dto.ts`
  - `backend/src/modules/workflow/workflow.service.ts`
  - `src/stores/log.ts` (前端)

## ADDED Requirements

### Requirement: 统一响应结构

系统 SHALL 提供统一的 API 响应结构，所有接口返回数据遵循以下格式：

```typescript
interface ApiResponse<T> {
  code: number;      // 业务状态码，0 表示成功
  message: string;   // 响应消息
  data: T;           // 响应数据
}
```

#### Scenario: 成功响应
- **WHEN** 接口执行成功
- **THEN** 返回 `{ code: 0, message: 'success', data: <实际数据> }`

#### Scenario: 错误响应
- **WHEN** 接口执行失败
- **THEN** 返回 `{ code: <错误码>, message: <错误信息>, data: null }`

### Requirement: 分页数据格式

系统 SHALL 对分页查询接口返回统一的分页数据结构：

```typescript
interface PaginatedData<T> {
  items: T[];        // 数据列表
  total: number;     // 总记录数
  page: number;      // 当前页码
  limit: number;     // 每页数量
  totalPages: number; // 总页数
}
```

#### Scenario: 分页查询成功
- **WHEN** 执行分页查询
- **THEN** 返回 `{ code: 0, message: 'success', data: { items: [...], total, page, limit, totalPages } }`

### Requirement: 业务状态码定义

系统 SHALL 定义统一的业务状态码：

| 状态码 | 含义 | 说明 |
|--------|------|------|
| 0 | 成功 | 请求处理成功 |
| 400 | 参数错误 | 请求参数验证失败 |
| 401 | 未授权 | 需要登录认证 |
| 403 | 禁止访问 | 无权限访问资源 |
| 404 | 资源不存在 | 请求的资源不存在 |
| 409 | 冲突 | 资源状态冲突 |
| 500 | 服务器错误 | 服务器内部错误 |

### Requirement: 全局异常过滤器

系统 SHALL 提供全局异常过滤器，统一处理所有异常并返回标准格式：

#### Scenario: NotFoundException 处理
- **WHEN** 抛出 `NotFoundException` 异常
- **THEN** 返回 `{ code: 404, message: <异常消息>, data: null }`

#### Scenario: BadRequestException 处理
- **WHEN** 抛出 `BadRequestException` 异常
- **THEN** 返回 `{ code: 400, message: <异常消息>, data: null }`

#### Scenario: 未知异常处理
- **WHEN** 发生未捕获的异常
- **THEN** 返回 `{ code: 500, message: '服务器内部错误', data: null }`

### Requirement: 响应工具类

系统 SHALL 提供响应工具类，简化控制器代码：

```typescript
class ResponseUtil {
  static success<T>(data: T, message = 'success'): ApiResponse<T>;
  static error(code: number, message: string): ApiResponse<null>;
  static paginated<T>(items: T[], total: number, page: number, limit: number): ApiResponse<PaginatedData<T>>;
}
```

## MODIFIED Requirements

### Requirement: 执行工作流接口返回格式

工作流执行接口 SHALL 返回扁平化的数据结构，不再嵌套 `code/message/data`：

**修改前**:
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "code": 200,
    "message": "执行成功",
    "data": { "executionId": "xxx", "status": "completed", ... }
  }
}
```

**修改后**:
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "executionId": "xxx",
    "status": "completed",
    "output": {},
    "startTime": "...",
    "endTime": "..."
  }
}
```

### Requirement: 分页接口字段统一

所有分页接口 SHALL 使用 `items` 作为列表字段名，移除 `data` 字段名的使用：

**修改前** (部分接口):
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "data": [...],
    "total": 10,
    "page": 1,
    "limit": 10
  }
}
```

**修改后**:
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "items": [...],
    "total": 10,
    "page": 1,
    "limit": 10,
    "totalPages": 1
  }
}
```

## REMOVED Requirements

### Requirement: 嵌套响应格式

**Reason**: 嵌套的响应格式导致前端需要多次解构数据，增加了复杂度
**Migration**: 移除控制器中手动构建的 `{ code, message, data }` 结构，直接返回数据由拦截器统一包装
