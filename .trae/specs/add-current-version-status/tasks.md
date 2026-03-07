# Tasks

- [x] Task 1: 后端 - 扩展 Workflow 实体和迁移
  - [x] SubTask 1.1: 在 Workflow 实体中添加 `currentVersionStatus` 字段
  - [x] SubTask 1.2: 创建数据库迁移脚本添加新字段
  - [x] SubTask 1.3: 更新相关 DTO 类型定义

- [x] Task 2: 后端 - 修改版本创建逻辑
  - [x] SubTask 2.1: 修改创建版本时更新 `currentVersionStatus` 为 `draft`
  - [x] SubTask 2.2: 确保事务一致性

- [x] Task 3: 后端 - 修改版本发布逻辑
  - [x] SubTask 3.1: 修改 `publish` 方法，更新 `currentVersionStatus` 为 `published`
  - [x] SubTask 3.2: 确保事务一致性

- [x] Task 4: 前端 - 更新类型定义
  - [x] SubTask 4.1: 在 `src/types/api/index.ts` 中更新 Workflow 接口
  - [x] SubTask 4.2: 添加 `currentVersionStatus` 字段

- [x] Task 5: 前端 - 更新工作流列表展示
  - [x] SubTask 5.1: 修改 `WorkflowList.vue` 显示最新版本状态
  - [x] SubTask 5.2: 根据状态显示不同的徽章样式

- [x] Task 6: 代码质量检查
  - [x] SubTask 6.1: 运行 lint 检查
  - [x] SubTask 6.2: 运行 TypeScript 类型检查

# Task Dependencies

- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 1]
- [Task 5] depends on [Task 4]
- [Task 4] depends on [Task 1]
- [Task 6] depends on [Task 2, Task 3, Task 4, Task 5]
