# Tasks

- [x] Task 1: 创建数据库迁移脚本
  - [x] SubTask 1.1: 创建 Prisma 迁移脚本重命名 `input_variables` 列为 `input_data`
  - [x] SubTask 1.2: 确保迁移脚本安全保留现有数据

- [x] Task 2: 更新 Prisma Schema
  - [x] SubTask 2.1: 修改 `schema.prisma` 中 `WorkflowExecution` 模型的 `inputVariables` 字段为 `inputData`
  - [x] SubTask 2.2: 更新 `@map` 注解从 `input_variables` 改为 `input_data`

- [x] Task 3: 更新后端代码
  - [x] SubTask 3.1: 更新 `workflow-execution.entity.ts` 中 `inputVariables` 为 `inputData`
  - [x] SubTask 3.2: 更新 `create-workflow-execution.dto.ts` 中 `inputVariables` 为 `inputData`
  - [x] SubTask 3.3: 更新 `workflow-execution.events.ts` 中 `ExecuteWorkflowEventData.inputVariables` 为 `inputData`
  - [x] SubTask 3.4: 更新 `workflow-execution.service.ts` 中相关引用
  - [x] SubTask 3.5: 更新 `workflow.service.ts` 中 `execution.inputVariables` 相关引用
  - [x] SubTask 3.6: 更新 `workflow-execution.processor.ts` 中相关引用
  - [x] SubTask 3.7: 更新 `workflow-execution-logger.ts` 中日志记录的 `inputVariables` 字段名

- [x] Task 4: 更新前端代码
  - [x] SubTask 4.1: 更新 `src/types/api/index.ts` 中相关类型定义
  - [x] SubTask 4.2: 更新 `src/composables/useFlowExecutor.ts` 中 `inputVariables` 参数名

- [x] Task 5: 更新测试用例
  - [x] SubTask 5.1: 更新后端测试中 `inputVariables` 相关断言
  - [x] SubTask 5.2: 更新前端测试中相关类型引用

- [x] Task 6: 验证
  - [x] SubTask 6.1: 运行 `pnpm run test` 确保所有测试通过
  - [x] SubTask 6.2: 运行 `pnpm run lint` 确保代码风格正确
  - [x] SubTask 6.3: 运行 `pnpm run typecheck` 确保类型检查通过

# Task Dependencies

- Task 1 和 Task 2 需要同时完成（迁移脚本和 Schema 定义需一致）
- Task 3 依赖 Task 2 完成
- Task 4 依赖 Task 3 完成
- Task 5 依赖 Task 3 和 Task 4 完成
- Task 6 依赖 Task 1-5 完成
