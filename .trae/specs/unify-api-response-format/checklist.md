# Checklist

## 响应结构规范

- [x] `ApiResponse<T>` 接口定义完整，包含 `code`、`message`、`data` 字段
- [x] `PaginatedData<T>` 接口定义完整，包含 `items`、`total`、`page`、`limit`、`totalPages` 字段
- [x] 业务状态码枚举 `BusinessCode` 定义完整，包含所有常用状态码

## 异常处理

- [x] 全局 HTTP 异常过滤器正确处理 NestJS 内置异常
- [x] 全局异常过滤器捕获所有未处理异常
- [x] 异常响应格式符合统一规范 `{ code, message, data: null }`

## 响应拦截器

- [x] 成功响应自动包装为 `{ code: 0, message: 'success', data: ... }`
- [x] 分页数据正确识别并保持结构不变

## 控制器改造

- [x] `workflow.controller.ts` 执行接口移除嵌套响应格式
- [x] `workflow.controller.ts` 分页接口使用 `items` 字段
- [x] `workflow-execution.controller.ts` 分页接口使用 `items` 字段
- [x] `workflow-version.controller.ts` 返回格式统一
- [x] `workflow-snapshot.controller.ts` 返回格式统一
- [x] `workflow-execution-log.controller.ts` 分页接口使用 `items` 字段
- [x] `workflow-status-history.controller.ts` 返回格式统一

## DTO 更新

- [x] `ExecuteWorkflowResponseDto` 移除嵌套结构，直接返回执行结果数据
- [x] `PaginatedResult` 接口与 `PaginatedData` 保持一致

## Swagger 文档

- [x] 所有接口的 Swagger 文档正确描述统一响应格式
- [x] 分页接口文档正确描述 `items` 字段

## 验证测试

- [x] 代码 lint 检查通过
- [x] 单元测试通过
- [x] 启动服务后接口返回格式正确

## 前端适配

- [x] `src/stores/log.ts` 中 `fetchLogsByInstanceId` 方法使用 `response.data.items` 而非 `response.data.data`
