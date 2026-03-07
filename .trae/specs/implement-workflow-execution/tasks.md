# Tasks

- [x] Task 1: 后端 - 实现工作流执行 API 接口

  - [x] SubTask 1.1: 在 workflow.controller.ts 中新增 POST /:id/execute 接口
  - [x] SubTask 1.2: 在 workflow.service.ts 中实现执行逻辑，包括获取最新发布版本、解析开始节点参数、执行流程、返回结束节点变量
  - [x] SubTask 1.3: 创建执行请求和响应的 DTO 类型定义
  - [x] SubTask 1.4: 实现异常处理，包括工作流不存在、未发布、执行失败等场景

- [x] Task 2: 后端 - 实现工作流执行信息查询接口

  - [x] SubTask 2.1: 在 workflow.controller.ts 中新增 GET /:id/execution-info 接口
  - [x] SubTask 2.2: 实现从快照中提取开始节点入参定义和结束节点出参定义的逻辑
  - [x] SubTask 2.3: 生成完整的执行 URL 地址

- [x] Task 3: 前端 - 新增工作流执行 API 调用

  - [x] SubTask 3.1: 在 src/api/workflow.ts 中新增 execute 方法
  - [x] SubTask 3.2: 在 src/api/workflow.ts 中新增 getExecutionInfo 方法
  - [x] SubTask 3.3: 定义相关的 TypeScript 类型

- [x] Task 4: 前端 - 增强工作流列表功能

  - [x] SubTask 4.1: 在 WorkflowList.vue 中新增"复制"操作按钮和逻辑
  - [x] SubTask 4.2: 在 WorkflowList.vue 中新增"查看执行信息"操作按钮
  - [x] SubTask 4.3: 创建执行信息弹窗组件，展示入参、出参、请求地址
  - [x] SubTask 4.4: 实现请求地址一键复制功能

- [x] Task 5: 前端 - 整合执行器执行模式

  - [x] SubTask 5.1: 在 useFlowExecutor.ts 中新增后端执行模式支持
  - [x] SubTask 5.2: 实现本地执行和后端执行的切换逻辑
  - [x] SubTask 5.3: 完善执行状态的实时反馈

- [x] Task 6: 前端 - 异常处理机制
  - [x] SubTask 6.1: 创建统一的错误处理工具函数
  - [x] SubTask 6.2: 实现接口调用失败的重试机制
  - [x] SubTask 6.3: 完善错误提示的用户体验

# Task Dependencies

- [Task 3] depends on [Task 1, Task 2]
- [Task 4] depends on [Task 3]
- [Task 5] depends on [Task 3]
- [Task 6] depends on [Task 3]
