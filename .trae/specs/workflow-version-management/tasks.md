# Tasks

- [x] Task 1: 后端 - 修改工作流创建逻辑，自动创建初始版本和快照
  - [x] 修改 `workflow.service.ts` 的 `create` 方法
  - [x] 使用事务确保工作流、版本、快照同时创建成功
  - [x] 添加单元测试验证创建逻辑

- [x] Task 2: 后端 - 新增复制版本API
  - [x] 在 `workflow-version.controller.ts` 添加 `POST /workflow-version/copy/:workflowId/:versionNumber` 接口
  - [x] 在 `workflow-version.service.ts` 实现 `copyVersion` 方法
  - [x] 复制版本时创建新版本记录并复制快照定义
  - [x] 重置工作流状态为 draft
  - [x] 添加单元测试

- [x] Task 3: 前端 - 新增复制版本API调用
  - [x] 在 `workflow-version.ts` 添加 `copyVersion` 方法

- [x] Task 4: 前端 - 优化版本选择组件和发布按钮
  - [x] 在版本下拉选择组件旁添加"复制版本"按钮
  - [x] 已发布状态显示"复制版本"按钮替代发布按钮
  - [x] 实现复制版本的点击处理逻辑
  - [x] 复制成功后刷新版本列表并切换到新版本

- [x] Task 5: 验证和测试
  - [x] 运行 lint 检查
  - [x] 运行单元测试
  - [x] 手动测试完整流程

# Task Dependencies
- Task 2 依赖 Task 1（需要了解版本创建逻辑）
- Task 3 依赖 Task 2（需要后端API先实现）
- Task 4 依赖 Task 3（需要前端API调用方法）
- Task 5 依赖 Task 1-4
