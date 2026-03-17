# 移除 buildQueryString 使用 axios params 检查清单

## Task 1: 更新 workflow.ts
- [x] buildQueryString 导入已移除
- [x] list 方法使用 params 选项
- [x] 类型检查通过

## Task 2: 更新 workflow-execution.ts
- [x] buildQueryString 导入已移除
- [x] list 方法使用 params 选项
- [x] getLogs 方法使用 params 选项
- [x] 类型检查通过

## Task 3: 更新 log.ts
- [x] buildQueryString 导入已移除
- [x] getLogsByInstanceId 方法使用 params 选项
- [x] 类型检查通过

## Task 4: 删除 utils.ts
- [x] 确认无其他文件引用 buildQueryString
- [x] src/api/utils.ts 文件已删除
- [x] 类型检查通过

## Task 5: 验证重构结果
- [x] pnpm run typecheck 通过
- [x] pnpm run lint 通过
- [x] pnpm run test 通过

## 最终验证
- [x] API 请求功能正常
- [x] 查询参数正确序列化
- [x] 无控制台错误
