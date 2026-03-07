# Tasks

- [x] Task 1: 修改后端快照保存服务逻辑

  - [x] SubTask 1.1: 修改 `workflow-snapshot.service.ts` 的 `saveDraft` 方法，添加 `versionId` 参数支持
  - [x] SubTask 1.2: 添加版本状态校验逻辑，确保只有草稿版本可以保存
  - [x] SubTask 1.3: 实现版本关联快照的查找和更新逻辑

- [x] Task 2: 修改后端快照保存 API 接口

  - [x] SubTask 2.1: 修改 `workflow-snapshot.controller.ts` 的 `saveDraft` 接口，接收 `versionId` 参数
  - [x] SubTask 2.2: 更新 API 文档和参数说明

- [x] Task 3: 修改前端 API 调用层

  - [x] SubTask 3.1: 修改 `workflow-snapshot.ts` 的 `saveDraft` 方法，添加 `versionId` 参数

- [x] Task 4: 修改前端保存逻辑

  - [x] SubTask 4.1: 修改 `WorkflowEditor.vue` 的 `handleSave` 方法，传入当前版本 ID

- [x] Task 5: 添加单元测试

  - [x] SubTask 5.1: 添加后端 `saveDraft` 方法的单元测试，覆盖版本快照保存场景
  - [x] SubTask 5.2: 添加版本状态校验的测试用例
  - [x] SubTask 5.3: 添加版本隔离性测试用例

- [ ] Task 6: 验证修复效果（需要手动测试）
  - [ ] SubTask 6.1: 手动测试版本复制后编辑保存流程
  - [ ] SubTask 6.2: 验证 v1 版本数据不受 v2 编辑影响
  - [ ] SubTask 6.3: 验证多次版本复制和编辑的数据隔离性

# Task Dependencies

- [Task 2] depends on [Task 1]
- [Task 4] depends on [Task 3]
- [Task 5] depends on [Task 1, Task 2, Task 3, Task 4]
- [Task 6] depends on [Task 5]
