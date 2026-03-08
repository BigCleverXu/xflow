# Tasks

## Phase 1: 后端执行引擎增强

- [x] Task 1: 创建节点执行器模块

  - [x] SubTask 1.1: 创建 `backend/src/modules/workflow/executors/` 目录结构
  - [x] SubTask 1.2: 创建节点执行器接口定义 `node-executor.interface.ts`
  - [x] SubTask 1.3: 创建节点执行器注册表 `node-executor.registry.ts`
  - [x] SubTask 1.4: 创建执行上下文和结果类型定义

- [x] Task 2: 实现 HTTP 请求节点执行器

  - [x] SubTask 2.1: 实现 `http-node.executor.ts`，支持 GET/POST/PUT/DELETE 等方法
  - [x] SubTask 2.2: 支持请求头、请求体参数配置
  - [x] SubTask 2.3: 支持变量引用解析（`{{nodeId.field}}`）
  - [x] SubTask 2.4: 支持超时和错误处理

- [x] Task 3: 实现条件判断节点执行器

  - [x] SubTask 3.1: 实现 `condition-node.executor.ts`
  - [x] SubTask 3.2: 支持多规则条件判断（AND/OR 逻辑）
  - [x] SubTask 3.3: 支持引用节点数据比较
  - [x] SubTask 3.4: 支持多种运算符（==, !=, >, <, contains 等）

- [x] Task 4: 实现开关节点执行器

  - [x] SubTask 4.1: 实现 `switch-node.executor.ts`
  - [x] SubTask 4.2: 支持多分支规则匹配
  - [x] SubTask 4.3: 支持默认分支处理

- [x] Task 5: 实现延迟节点执行器

  - [x] SubTask 5.1: 实现 `delay-node.executor.ts`
  - [x] SubTask 5.2: 支持毫秒、秒、分钟单位

- [x] Task 6: 实现开始和结束节点执行器
  - [x] SubTask 6.1: 实现 `start-node.executor.ts`，处理输入变量
  - [x] SubTask 6.2: 实现 `end-node.executor.ts`，处理输出变量

## Phase 2: 执行流程重构

- [x] Task 7: 重构 workflow.service.ts 的 execute 方法

  - [x] SubTask 7.1: 使用新的节点执行器架构
  - [x] SubTask 7.2: 实现节点依赖检查和拓扑排序
  - [x] SubTask 7.3: 实现条件分支和开关分支的路由逻辑
  - [x] SubTask 7.4: 实现节点级别的重试机制
  - [x] SubTask 7.5: 实现节点级别的超时控制

- [x] Task 8: 实现执行日志记录

  - [x] SubTask 8.1: 创建执行日志实体 `workflow-node-execution-log.entity.ts`
  - [x] SubTask 8.2: 在每个节点执行前后记录日志
  - [x] SubTask 8.3: 记录输入数据、输出数据、执行时间、错误信息

- [x] Task 9: 实现执行进度跟踪
  - [x] SubTask 9.1: 在执行过程中更新进度信息
  - [x] SubTask 9.2: 记录当前执行节点 ID
  - [x] SubTask 9.3: 记录已完成节点列表

## Phase 3: API 接口设计

- [x] Task 10: 创建执行进度查询 API

  - [x] SubTask 10.1: 添加 `GET /workflow-execution/:id/progress` 接口
  - [x] SubTask 10.2: 定义进度响应 DTO
  - [x] SubTask 10.3: 实现进度查询服务方法

- [x] Task 11: 创建执行日志查询 API

  - [x] SubTask 11.1: 添加 `GET /workflow-execution/:id/logs` 接口
  - [x] SubTask 11.2: 支持分页和日志级别过滤
  - [x] SubTask 11.3: 定义日志响应 DTO

- [x] Task 12: 增强执行状态 API
  - [x] SubTask 12.1: 扩展 `WorkflowExecution` 实体，增加进度字段
  - [x] SubTask 12.2: 添加当前执行节点、已完成节点数、总节点数字段

## Phase 4: 前端适配

- [x] Task 13: 重构 useFlowExecutor.ts

  - [x] SubTask 13.1: 移除 `executeFlowLocal` 方法
  - [x] SubTask 13.2: 增强 `executeFlowBackend` 方法
  - [x] SubTask 13.3: 实现进度轮询逻辑
  - [x] SubTask 13.4: 移除本地执行模式相关代码

- [x] Task 14: 更新前端 API 调用

  - [x] SubTask 14.1: 添加进度查询 API 调用方法
  - [x] SubTask 14.2: 添加日志查询 API 调用方法
  - [x] SubTask 14.3: 更新类型定义

- [x] Task 15: 更新执行状态 UI
  - [x] SubTask 15.1: 显示执行进度百分比
  - [x] SubTask 15.2: 显示当前执行节点
  - [x] SubTask 15.3: 显示执行日志列表

## Phase 5: 测试验证

- [ ] Task 16: 单元测试

  - [ ] SubTask 16.1: 为每个节点执行器编写单元测试
  - [ ] SubTask 16.2: 为执行流程编写单元测试
  - [ ] SubTask 16.3: 为 API 接口编写单元测试

- [ ] Task 17: 集成测试
  - [ ] SubTask 17.1: 测试完整工作流执行流程
  - [ ] SubTask 17.2: 测试条件分支执行
  - [ ] SubTask 17.3: 测试错误处理和重试
  - [ ] SubTask 17.4: 测试前端与后端的集成

# Task Dependencies

- [Task 2-6] depend on [Task 1]
- [Task 7] depends on [Task 1-6]
- [Task 8-9] depend on [Task 7]
- [Task 10-12] depend on [Task 8-9]
- [Task 13-15] depend on [Task 10-12]
- [Task 16-17] depend on [Task 1-15]
