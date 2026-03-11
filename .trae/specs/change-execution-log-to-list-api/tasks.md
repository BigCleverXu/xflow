# Tasks

- [x] Task 1: 后端新增列表查询方法
  - [x] SubTask 1.1: 在 WorkflowExecutionLogService 中新增 `findAllByExecution` 方法，返回所有日志（不分页）
  - [x] SubTask 1.2: 方法支持 `logLevel` 可选参数进行级别筛选
  - [x] SubTask 1.3: 日志按 `logTime` 倒序、`id` 倒序排列

- [x] Task 2: 后端新增列表接口端点
  - [x] SubTask 2.1: 在 WorkflowExecutionLogController 中新增 `GET /execution/:executionId/all` 端点
  - [x] SubTask 2.2: 添加 Swagger API 文档注解
  - [x] SubTask 2.3: 返回格式为 `{ items: WorkflowExecutionLog[] }`

- [x] Task 3: 前端 API 新增列表接口调用
  - [x] SubTask 3.1: 在 `src/api/workflow-execution-log.ts` 中新增 `listAllExecutionLogs` 函数
  - [x] SubTask 3.2: 定义 `ExecutionLogsListResponse` 接口类型

- [x] Task 4: 前端执行详情页调整
  - [x] SubTask 4.1: 修改 ExecutionDetail.vue 中的 `fetchLogs` 函数，调用新的列表接口
  - [x] SubTask 4.2: 调整响应数据处理逻辑，直接使用 `response.data.items`

- [x] Task 5: 添加测试用例
  - [x] SubTask 5.1: 后端单元测试：测试 `findAllByExecution` 方法
  - [x] SubTask 5.2: 后端单元测试：测试新的 Controller 端点
  - [x] SubTask 5.3: 运行所有测试确保通过

# Task Dependencies
- Task 2 依赖 Task 1（需要先有 Service 方法）
- Task 3 依赖 Task 2（需要先有后端接口）
- Task 4 依赖 Task 3（需要先有前端 API 函数）
- Task 5 依赖 Task 1、Task 2、Task 3、Task 4
