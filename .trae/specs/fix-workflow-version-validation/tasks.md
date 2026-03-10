# Tasks

- [x] Task 1: 修复版本查询逻辑
  - [x] SubTask 1.1: 修改 `workflow-execution.service.ts` 中 `create` 方法的版本查询
  - [x] SubTask 1.2: 将查询条件从单一 `versionNumber` 改为 `workflowId` 和 `versionNumber` 联合查询
  - [x] SubTask 1.3: 移除冗余的 `version.workflowId !== workflowId` 检查（因为查询已确保正确性）

- [x] Task 2: 验证修复效果
  - [x] SubTask 2.1: 创建新工作流并保存
  - [x] SubTask 2.2: 链接开始节点和结束节点
  - [x] SubTask 2.3: 点击运行，验证不再报错

# Task Dependencies

- Task 2 依赖 Task 1（需要先修复查询逻辑）
