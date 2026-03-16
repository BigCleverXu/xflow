# Checklist

## DTO 修改
- [x] `ExecuteWorkflowDto` 中字段名从 `variables` 改为 `inputData`
- [x] ApiProperty 描述信息已更新

## Service 层修改
- [x] `execute` 方法中 `executeWorkflowDto.variables` 改为 `executeWorkflowDto.inputData`
- [x] `executeWithProgress` 方法中相关引用已更新

## 测试修改
- [x] 测试用例中 `variables` 改为 `inputData`

## 验证
- [x] 所有单元测试通过 (`pnpm run test`) - 762 tests passed
- [x] 代码风格检查通过 (`pnpm run lint`) - 无新增问题
- [x] 类型检查通过 (`pnpm run typecheck`)
