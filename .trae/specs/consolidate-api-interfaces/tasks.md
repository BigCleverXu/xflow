# Tasks

- [x] Task 1: 删除后端冗余接口
  - [x] SubTask 1.1: 删除 workflow.controller.ts 中的 `POST :id/execute` 接口
  - [x] SubTask 1.2: 删除 workflow.controller.ts 中的 `GET :id/execution-info` 接口
  - [x] SubTask 1.3: 删除 workflow-version.controller.ts 中的 `POST publish/:workflowId/:versionNumber` 接口
  - [x] SubTask 1.4: 删除 workflow-version.service.ts 中的 `publishVersion` 方法

- [x] Task 2: 更新前端API层
  - [x] SubTask 2.1: 删除 workflow.ts 中的 `execute` 方法
  - [x] SubTask 2.2: 删除 workflow.ts 中的 `getExecutionInfo` 方法
  - [x] SubTask 2.3: 更新 useFlowExecutor.ts 中的执行调用，使用 `executeByInstanceId`

- [x] Task 3: 更新API文档
  - [x] SubTask 3.1: 更新 backend/docs/API.md，移除已删除接口的说明
  - [x] SubTask 3.2: 确保保留接口的文档说明清晰准确

- [x] Task 4: 更新测试文件
  - [x] SubTask 4.1: 删除或更新 workflow.controller.spec.ts 中相关测试
  - [x] SubTask 4.2: 删除或更新 workflow-version.controller.spec.ts 中相关测试

- [x] Task 5: 验证与测试
  - [x] SubTask 5.1: 运行后端单元测试确保通过
  - [x] SubTask 5.2: 运行前端类型检查确保通过
  - [x] SubTask 5.3: 运行lint检查确保代码规范

# Task Dependencies

- Task 2 依赖 Task 1 完成
- Task 3 和 Task 4 可与 Task 2 并行执行
- Task 5 依赖所有其他任务完成
