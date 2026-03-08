# Tasks

- [x] Task 1: 前端属性定义修改
  - [x] SubTask 1.1: 修改 `src/config/nodeConfigSchemas.ts`，将延迟节点的 `delay` 字段改为 `timeout`
  - [x] SubTask 1.2: 修改 `src/config/nodeUsageGuides.ts`，更新延迟节点的使用说明文档

- [x] Task 2: 前端执行器修改
  - [x] SubTask 2.1: 修改 `src/nodes/executors/nodes/delayNode.ts`，仅使用 `timeout` 属性，忽略 `delay` 属性
  - [x] SubTask 2.2: 更新日志输出，确保显示 `timeout` 属性值

- [x] Task 3: 后端执行器修改
  - [x] SubTask 3.1: 修改 `backend/src/modules/workflow/executors/nodes/delay-node.executor.ts`，仅使用 `timeout` 属性
  - [x] SubTask 3.2: 移除 `delay` 属性的兼容逻辑和警告日志
  - [x] SubTask 3.3: 更新日志输出，确保显示 `timeout` 属性值

- [x] Task 4: 后端工作流服务修改
  - [x] SubTask 4.1: 修改 `backend/src/modules/workflow/workflow.service.ts`，更新延迟节点超时计算逻辑

- [x] Task 5: 单元测试修改
  - [x] SubTask 5.1: 修改 `backend/src/modules/workflow/executors/nodes/delay-node.executor.spec.ts`，更新所有测试用例使用 `timeout` 属性
  - [x] SubTask 5.2: 移除 `delay` 属性相关的测试用例
  - [x] SubTask 5.3: 添加 `timeout` 属性优先级测试（当同时存在 `delay` 和 `timeout` 时应使用 `timeout`）

- [x] Task 6: 验证和测试
  - [x] SubTask 6.1: 运行后端单元测试，确保所有测试通过
  - [x] SubTask 6.2: 运行前端 lint 检查，确保代码质量

# Task Dependencies
- Task 2 依赖 Task 1 完成
- Task 4 依赖 Task 3 完成
- Task 5 依赖 Task 3 和 Task 4 完成
- Task 6 依赖所有其他任务完成
