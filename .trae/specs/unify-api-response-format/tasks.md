# Tasks

- [x] Task 1: 定义统一响应接口和类型
  - [x] SubTask 1.1: 扩展 `response.interface.ts`，添加分页数据接口 `PaginatedData<T>`
  - [x] SubTask 1.2: 创建业务状态码枚举 `BusinessCode`
  - [x] SubTask 1.3: 创建响应工具类 `ResponseUtil`

- [x] Task 2: 创建全局异常过滤器
  - [x] SubTask 2.1: 创建 `http-exception.filter.ts` 统一处理 HTTP 异常
  - [x] SubTask 2.2: 创建 `all-exceptions.filter.ts` 处理所有未捕获异常
  - [x] SubTask 2.3: 在 `main.ts` 中注册全局异常过滤器

- [x] Task 3: 更新响应拦截器
  - [x] SubTask 3.1: 修改 `transform.interceptor.ts` 支持分页数据自动识别
  - [x] SubTask 3.2: 添加响应数据的类型安全检查

- [x] Task 4: 改造工作流模块接口
  - [x] SubTask 4.1: 修改 `workflow.controller.ts` 移除嵌套响应格式
  - [x] SubTask 4.2: 修改 `execute-workflow.dto.ts` 移除嵌套结构定义
  - [x] SubTask 4.3: 更新 `workflow.service.ts` 的 `PaginatedResult` 接口与统一格式一致

- [x] Task 5: 改造工作流执行模块接口
  - [x] SubTask 5.1: 修改 `workflow-execution.controller.ts` 确保返回格式统一
  - [x] SubTask 5.2: 更新分页查询方法返回 `items` 字段

- [x] Task 6: 改造工作流版本模块接口
  - [x] SubTask 6.1: 修改 `workflow-version.controller.ts` 确保返回格式统一

- [x] Task 7: 改造工作流快照模块接口
  - [x] SubTask 7.1: 修改 `workflow-snapshot.controller.ts` 确保返回格式统一

- [x] Task 8: 改造工作流执行日志模块接口
  - [x] SubTask 8.1: 修改 `workflow-execution-log.controller.ts` 分页接口使用 `items` 字段
  - [x] SubTask 8.2: 更新服务层分页返回格式

- [x] Task 9: 改造工作流状态历史模块接口
  - [x] SubTask 9.1: 修改 `workflow-status-history.controller.ts` 确保返回格式统一

- [x] Task 10: 更新 Swagger 文档
  - [x] SubTask 10.1: 创建统一的响应 DTO 装饰器
  - [x] SubTask 10.2: 更新所有接口的 Swagger 注解使用统一响应格式

- [x] Task 11: 验证和测试
  - [x] SubTask 11.1: 运行 lint 检查代码规范
  - [x] SubTask 11.2: 运行测试确保功能正常
  - [x] SubTask 11.3: 启动服务验证接口返回格式

- [x] Task 12: 前端适配接口返回格式变更
  - [x] SubTask 12.1: 修改 `src/stores/log.ts` 中 `fetchLogsByInstanceId` 方法，将 `response.data.data` 改为 `response.data.items`

# Task Dependencies

- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 1]
- [Task 4] depends on [Task 1, Task 2, Task 3]
- [Task 5] depends on [Task 1, Task 2, Task 3]
- [Task 6] depends on [Task 1, Task 2, Task 3]
- [Task 7] depends on [Task 1, Task 2, Task 3]
- [Task 8] depends on [Task 1, Task 2, Task 3]
- [Task 9] depends on [Task 1, Task 2, Task 3]
- [Task 10] depends on [Task 4, Task 5, Task 6, Task 7, Task 8, Task 9]
- [Task 11] depends on [Task 10]
