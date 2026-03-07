# Tasks

- [x] Task 1: 后端 - 扩展 Workflow 实体和 DTO

  - [x] SubTask 1.1: 在 Workflow 实体中添加 `latestPublishedVersion` 字段（可选，类型为 number）
  - [x] SubTask 1.2: 在 Workflow 实体中添加 `latestPublishedAt` 字段（可选，类型为 Date）
  - [x] SubTask 1.3: 创建数据库迁移脚本添加新字段
  - [x] SubTask 1.4: 更新相关 DTO 类型定义

- [x] Task 2: 后端 - 修改工作流列表查询逻辑

  - [x] SubTask 2.1: 修改 `workflow.service.ts` 的 `findAll` 方法，查询时关联版本信息
  - [x] SubTask 2.2: 使用子查询或 LEFT JOIN 获取每个工作流的最新发布版本
  - [x] SubTask 2.3: 确保查询性能，避免 N+1 问题
  - [x] SubTask 2.4: 返回数据包含 `latestPublishedVersion` 和 `latestPublishedAt` 字段

- [x] Task 3: 后端 - 更新发布逻辑

  - [x] SubTask 3.1: 修改 `workflow.service.ts` 的 `publish` 方法
  - [x] SubTask 3.2: 发布时更新 `latestPublishedVersion` 和 `latestPublishedAt` 字段
  - [x] SubTask 3.3: 确保事务一致性

- [x] Task 4: 前端 - 更新类型定义

  - [x] SubTask 4.1: 在 `src/types/api/index.ts` 中更新 Workflow 接口
  - [x] SubTask 4.2: 添加 `latestPublishedVersion` 和 `latestPublishedAt` 字段

- [x] Task 5: 前端 - 更新工作流列表展示

  - [x] SubTask 5.1: 修改 `WorkflowList.vue` 的版本显示逻辑
  - [x] SubTask 5.2: 当有已发布版本时，显示最新发布版本号
  - [x] SubTask 5.3: 当无已发布版本时，显示当前版本号并标注"草稿"
  - [x] SubTask 5.4: 添加发布时间显示（可选）

- [x] Task 6: 后端单元测试

  - [x] SubTask 6.1: 为新增字段编写测试
  - [x] SubTask 6.2: 为列表查询逻辑编写测试
  - [x] SubTask 6.3: 为发布逻辑更新编写测试

- [x] Task 7: 前端单元测试

  - [x] SubTask 7.1: 为版本显示逻辑编写测试
  - [x] SubTask 7.2: 为无发布版本情况编写测试

- [x] Task 8: 集成测试与验证

  - [x] SubTask 8.1: 测试存在多个版本时显示最新发布版本
  - [x] SubTask 8.2: 测试发布新版本后列表自动更新
  - [x] SubTask 8.3: 测试无已发布版本时的友好显示
  - [x] SubTask 8.4: 测试所有相关页面的一致性

- [x] Task 9: 代码质量检查
  - [x] SubTask 9.1: 运行 lint 检查
  - [x] SubTask 9.2: 运行 TypeScript 类型检查

# Task Dependencies

- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 1]
- [Task 5] depends on [Task 4]
- [Task 4] depends on [Task 1]
- [Task 6] depends on [Task 1, Task 2, Task 3]
- [Task 7] depends on [Task 4, Task 5]
- [Task 8] depends on [Task 6, Task 7]
- [Task 9] depends on [Task 8]
