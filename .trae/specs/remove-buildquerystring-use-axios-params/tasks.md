# Tasks

- [x] Task 1: 更新 workflow.ts 使用 axios params
  - [x] SubTask 1.1: 移除 buildQueryString 导入
  - [x] SubTask 1.2: 更新 list 方法使用 params 选项
  - [x] SubTask 1.3: 运行类型检查验证

- [x] Task 2: 更新 workflow-execution.ts 使用 axios params
  - [x] SubTask 2.1: 移除 buildQueryString 导入
  - [x] SubTask 2.2: 更新 list 方法使用 params 选项
  - [x] SubTask 2.3: 更新 getLogs 方法使用 params 选项
  - [x] SubTask 2.4: 运行类型检查验证

- [x] Task 3: 更新 log.ts 使用 axios params
  - [x] SubTask 3.1: 移除 buildQueryString 导入
  - [x] SubTask 3.2: 更新 getLogsByInstanceId 方法使用 params 选项
  - [x] SubTask 3.3: 运行类型检查验证

- [x] Task 4: 删除 utils.ts 文件
  - [x] SubTask 4.1: 确认无其他文件引用 buildQueryString
  - [x] SubTask 4.2: 删除 src/api/utils.ts 文件
  - [x] SubTask 4.3: 运行类型检查验证

- [x] Task 5: 验证重构结果
  - [x] SubTask 5.1: 运行 pnpm run typecheck
  - [x] SubTask 5.2: 运行 pnpm run lint
  - [x] SubTask 5.3: 运行 pnpm run test

# Task Dependencies

- Task 1-3 可并行执行
- Task 4 依赖 Task 1-3 完成
- Task 5 依赖 Task 4 完成
