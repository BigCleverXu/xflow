# 修复操作日志记录问题 Spec

## Why
当前操作日志记录存在两个问题：
1. GET 请求的查询参数（query params）没有被记录，只记录了 body
2. request_params 被 HTML 转义后保存，导致查看困难（如 `{` 变成 `\u003c`）

## What Changes
- 修改 OperateLogAspect，同时收集 GET 请求的 query 参数和其他请求的 body 参数
- 移除 HTML 转义处理，保留原始 JSON 格式便于查看

## Impact
- Affected specs: 操作日志记录功能
- Affected code: `backend/src/common/aspect/operate-log.aspect.ts`

## ADDED Requirements

### Requirement: 记录 GET 请求的查询参数
系统 SHALL 在记录 GET 请求时，将 query 参数作为 request_params 保存。

#### Scenario: GET 请求记录
- **WHEN** 用户调用带 @OperateLog 注解的 GET 接口
- **THEN** request_params 记录 request.query 的内容

### Requirement: 保留可读的 JSON 格式
系统 SHALL 保留 request_params 的原始 JSON 格式，不进行 HTML 转义。

#### Scenario: 可读的请求参数
- **WHEN** 记录请求参数时
- **THEN** request_params 保存原始 JSON 字符串，便于直接查看

## Technical Design

### 当前问题代码
```typescript
// 问题1: 只使用 request.body，GET请求没有body
request.body,

// 问题2: HTML转义导致JSON难以阅读
this.sanitizationService.sanitize(
  this.truncate(JSON.stringify(requestParams), 2000),
)
```

### 修复方案
```typescript
// 根据HTTP方法选择参数来源
const requestParams = method === 'GET' ? request.query : request.body;

// 不再进行HTML转义，直接保存JSON字符串
this.truncate(JSON.stringify(requestParams), 2000)
```
