# Tasks

- [x] Task 1: 初始化 NestJS 项目结构

  - [x] SubTask 1.1: 创建 backend 目录并初始化 NestJS 项目
  - [x] SubTask 1.2: 配置 TypeORM 和 MySQL 数据库连接
  - [x] SubTask 1.3: 配置 Swagger 文档模块
  - [x] SubTask 1.4: 配置测试环境

- [x] Task 2: 创建数据库实体和迁移

  - [x] SubTask 2.1: 创建 Workflow 实体
  - [x] SubTask 2.2: 创建 WorkflowVersion 实体
  - [x] SubTask 2.3: 创建 WorkflowSnapshot 实体
  - [x] SubTask 2.4: 创建 WorkflowNode 实体
  - [x] SubTask 2.5: 创建 WorkflowExecution 实体
  - [x] SubTask 2.6: 创建 WorkflowExecutionLog 实体
  - [x] SubTask 2.7: 创建 WorkflowStatusHistory 实体
  - [x] SubTask 2.8: 生成数据库迁移文件

- [x] Task 3: 实现工作流基础信息模块
  - [x] SubTask 3.1: 编写Workflow模块单元测试
  - [x] SubTask 3.2: 实现WorkflowService CRUD方法
  - [x] SubTask 3.3: 实现WorkflowController REST API
  - [x] SubTask 3.4: 添加Swagger API文档注解

- [x] Task 4: 实现工作流版本管理模块
  - [x] SubTask 4.1: 编写WorkflowVersion模块单元测试
  - [x] SubTask 4.2: 实现版本创建和查询功能
  - [x] SubTask 4.3: 实现版本回溯功能
  - [x] SubTask 4.4: 实现WorkflowVersionController REST API

- [x] Task 5: 实现工作流快照模块
  - [x] SubTask 5.1: 编写WorkflowSnapshot模块单元测试
  - [x] SubTask 5.2: 实现快照保存功能
  - [x] SubTask 5.3: 实现快照恢复功能
  - [x] SubTask 5.4: 实现WorkflowSnapshotController REST API

- [x] Task 6: 实现工作流节点模块
  - [x] SubTask 6.1: 编写WorkflowNode模块单元测试
  - [x] SubTask 6.2: 实现节点批量保存功能
  - [x] SubTask 6.3: 实现节点查询功能
  - [x] SubTask 6.4: 实现WorkflowNodeController REST API

- [x] Task 7: 实现工作流执行实例模块
  - [x] SubTask 7.1: 编写WorkflowExecution模块单元测试
  - [x] SubTask 7.2: 实现执行实例创建功能
  - [x] SubTask 7.3: 实现执行状态更新功能
  - [x] SubTask 7.4: 实现执行历史查询功能
  - [x] SubTask 7.5: 实现WorkflowExecutionController REST API

- [x] Task 8: 实现工作流执行日志模块
  - [x] SubTask 8.1: 编写WorkflowExecutionLog模块单元测试
  - [x] SubTask 8.2: 实现日志批量写入功能（高并发优化）
  - [x] SubTask 8.3: 实现日志查询和筛选功能
  - [x] SubTask 8.4: 实现WorkflowExecutionLogController REST API

- [x] Task 9: 实现工作流状态流转模块
  - [x] SubTask 9.1: 编写WorkflowStatusHistory模块单元测试
  - [x] SubTask 9.2: 实现状态变更记录功能
  - [x] SubTask 9.3: 实现状态历史查询功能
  - [x] SubTask 9.4: 实现WorkflowStatusHistoryController REST API

- [x] Task 10: 集成测试和文档输出
  - [x] SubTask 10.1: 编写API集成测试
  - [x] SubTask 10.2: 运行所有测试用例确保通过
  - [x] SubTask 10.3: 生成Swagger API文档
  - [x] SubTask 10.4: 输出接口文档供前端对接

# Task Dependencies

- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 2]
- [Task 4] depends on [Task 2, Task 3]
- [Task 5] depends on [Task 2, Task 4]
- [Task 6] depends on [Task 2, Task 4]
- [Task 7] depends on [Task 2, Task 3]
- [Task 8] depends on [Task 2, Task 7]
- [Task 9] depends on [Task 2, Task 3]
- [Task 10] depends on [Task 3, Task 4, Task 5, Task 6, Task 7, Task 8, Task 9]
