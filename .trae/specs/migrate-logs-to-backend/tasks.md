# Tasks

## 后端改造任务

- [x] Task 1: 增强后端日志实体和服务
  - [x] SubTask 1.1: 扩展WorkflowExecutionLog实体，添加缺失字段（executionTime, category, source, tags等）
  - [x] SubTask 1.2: 更新CreateWorkflowExecutionLogDto，支持完整的日志详情
  - [x] SubTask 1.3: 增强WorkflowExecutionLogService，支持批量日志创建和按traceId查询

- [x] Task 2: 改造后端节点执行器日志记录
  - [x] SubTask 2.1: 修改start-node.executor.ts，集成日志服务并保持日志格式一致
  - [x] SubTask 2.2: 修改end-node.executor.ts，集成日志服务并保持日志格式一致
  - [x] SubTask 2.3: 修改http-node.executor.ts，集成日志服务并保持日志格式一致
  - [x] SubTask 2.4: 修改condition-node.executor.ts，集成日志服务并保持日志格式一致
  - [x] SubTask 2.5: 修改switch-node.executor.ts，集成日志服务并保持日志格式一致
  - [x] SubTask 2.6: 修改delay-node.executor.ts，集成日志服务并保持日志格式一致

- [x] Task 3: 创建后端日志批量写入API
  - [x] SubTask 3.1: 在workflow-execution-log.controller.ts添加批量创建日志端点
  - [x] SubTask 3.2: 实现日志批量写入的优化逻辑

## 前端改造任务

- [x] Task 4: 创建前端日志API服务
  - [x] SubTask 4.1: 创建日志API客户端模块（src/api/log.ts）
  - [x] SubTask 4.2: 定义日志相关的TypeScript类型

- [x] Task 5: 改造前端节点执行器日志处理
  - [x] SubTask 5.1: 修改helpers.ts，移除getLogStore直接调用，改为收集日志数据
  - [x] SubTask 5.2: 修改startNode.ts，收集日志数据而非直接存储
  - [x] SubTask 5.3: 修改endNode.ts，收集日志数据而非直接存储
  - [x] SubTask 5.4: 修改httpNode.ts，收集日志数据而非直接存储
  - [x] SubTask 5.5: 修改conditionNode.ts，收集日志数据而非直接存储
  - [x] SubTask 5.6: 修改switchNode.ts，收集日志数据而非直接存储
  - [x] SubTask 5.7: 修改delayNode.ts，收集日志数据而非直接存储

- [x] Task 6: 改造前端日志Store
  - [x] SubTask 6.1: 移除logStorage.ts中的IndexedDB和sessionStorage持久化逻辑
  - [x] SubTask 6.2: 修改log.ts Store，改为从后端API获取日志数据
  - [x] SubTask 6.3: 添加日志刷新和分页查询方法

- [x] Task 7: 改造工作流执行器
  - [x] SubTask 7.1: 在工作流执行完成后，批量发送日志到后端
  - [x] SubTask 7.2: 确保日志发送失败时有适当的错误处理

## 验证任务

- [x] Task 8: 编写测试和验证
  - [x] SubTask 8.1: 编写后端日志服务单元测试
  - [x] SubTask 8.2: 编写前端日志API客户端测试
  - [x] SubTask 8.3: 验证用户点击运行按钮触发时日志正确记录
  - [x] SubTask 8.4: 验证API接口调用触发时日志正确记录
  - [x] SubTask 8.5: 验证日志内容和格式与原实现一致

# Task Dependencies
- Task 1 应最先完成，为后续任务提供基础
- Task 2 依赖 Task 1
- Task 3 依赖 Task 1
- Task 4 可与 Task 1 并行
- Task 5 依赖 Task 4
- Task 6 依赖 Task 4
- Task 7 依赖 Task 5 和 Task 3
- Task 8 依赖所有其他任务完成
