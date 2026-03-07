# Tasks

- [x] Task 1: 后端 - 新增获取已发布版本 API

  - [x] SubTask 1.1: 在 `workflow-version.service.ts` 中添加 `findPublished` 方法，查询状态为 published 的版本，按创建时间倒序排列
  - [x] SubTask 1.2: 在 `workflow-version.controller.ts` 中添加 `GET /workflow-version/workflow/:workflowId/published` 接口
  - [ ] SubTask 1.3: 添加单元测试验证已发布版本获取逻辑

- [x] Task 2: 前端 - 新增获取已发布版本 API 调用

  - [x] SubTask 2.1: 在 `workflow-version.ts` 中添加 `getPublished` 方法调用后端 API

- [x] Task 3: 前端 - 修改编辑权限判断逻辑

  - [x] SubTask 3.1: 在 `WorkflowEditor.vue` 中修改 `isReadOnly` 计算属性，基于 `currentVersion.status` 判断
  - [x] SubTask 3.2: 添加 `watch` 监听版本切换，确保编辑权限实时更新
  - [x] SubTask 3.3: 优化提示信息文案，明确告知用户当前版本的编辑权限状态

- [x] Task 4: 前端 - 修改初始化加载逻辑

  - [x] SubTask 4.1: 修改 `loadLatestSnapshot` 方法为 `loadInitialSnapshot`，优先加载已发布版本
  - [x] SubTask 4.2: 实现加载逻辑：先尝试获取已发布版本，如无则获取最新版本
  - [x] SubTask 4.3: 更新 `selectedVersionNumber` 为实际加载的版本号

- [x] Task 5: 验证和测试
  - [x] SubTask 5.1: 运行后端 lint 检查
  - [x] SubTask 5.2: 运行前端 lint 检查
  - [ ] SubTask 5.3: 手动测试：打开已发布工作流，验证默认加载已发布版本
  - [ ] SubTask 5.4: 手动测试：切换到已发布版本，验证编辑功能禁用
  - [ ] SubTask 5.5: 手动测试：切换到草稿版本，验证编辑功能启用
  - [ ] SubTask 5.6: 手动测试：无已发布版本的工作流，验证加载最新版本

# Task Dependencies

- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 2]
- [Task 4] depends on [Task 2]
- [Task 5] depends on [Task 1, Task 2, Task 3, Task 4]
