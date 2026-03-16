# Tasks

- [x] Task 1: 修改 DTO 定义
  - [x] SubTask 1.1: 将 `execute-workflow.dto.ts` 中的 `variables` 字段重命名为 `inputData`
  - [x] SubTask 1.2: 更新 ApiProperty 描述信息

- [x] Task 2: 更新 Service 层代码
  - [x] SubTask 2.1: 更新 `workflow.service.ts` 中 `execute` 方法对 `executeWorkflowDto.variables` 的引用
  - [x] SubTask 2.2: 更新 `workflow.service.ts` 中 `executeWithProgress` 方法的相关引用

- [x] Task 3: 更新测试用例
  - [x] SubTask 3.1: 更新 `workflow.controller.spec.ts` 中测试用例的 `variables` 为 `inputData`

- [x] Task 4: 验证
  - [x] SubTask 4.1: 运行 `pnpm run test` 确保所有测试通过
  - [x] SubTask 4.2: 运行 `pnpm run lint` 确保代码风格正确
  - [x] SubTask 4.3: 运行 `pnpm run typecheck` 确保类型检查通过

# Task Dependencies

- Task 1 必须首先完成
- Task 2 依赖 Task 1
- Task 3 依赖 Task 1
- Task 4 依赖 Task 1-3 完成
