# Checklist

## 数据库迁移
- [x] 创建迁移脚本重命名 `input_variables` 列为 `input_data`
- [x] 迁移脚本保留现有数据

## Prisma Schema
- [x] `WorkflowExecution.inputVariables` 重命名为 `inputData`
- [x] `@map("input_variables")` 改为 `@map("input_data")`

## 后端代码
- [x] `workflow-execution.entity.ts` 中 `inputVariables` 改为 `inputData`
- [x] `create-workflow-execution.dto.ts` 中 `inputVariables` 改为 `inputData`
- [x] `workflow-execution.events.ts` 中 `inputVariables` 改为 `inputData`
- [x] `workflow-execution.service.ts` 中相关引用已更新
- [x] `workflow.service.ts` 中 `execution.inputVariables` 相关引用已更新
- [x] `workflow-execution.processor.ts` 中相关引用已更新
- [x] `workflow-execution-logger.ts` 中日志字段名已更新

## 前端代码
- [x] `src/types/api/index.ts` 中类型定义已更新
- [x] `src/composables/useFlowExecutor.ts` 中参数名已更新

## 测试
- [x] 后端测试中 `inputVariables` 相关断言已更新
- [x] 前端测试中相关类型引用已更新

## 验证
- [x] 所有单元测试通过 (`pnpm run test`) - 后端 762 tests passed
- [x] 代码风格检查通过 (`pnpm run lint`)
- [x] 类型检查通过 (`pnpm run typecheck`)
