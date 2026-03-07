# Tasks

- [x] Task 1: 后端 - 修改 publish 方法，移除版本创建逻辑
  - [x] 修改 `workflow.service.ts` 的 `publish` 方法
  - [x] 发布时只更新状态为 PUBLISHED，不创建新版本
  - [x] 更新单元测试

- [x] Task 2: 前端 - 移除冗余的复制版本按钮
  - [x] 移除版本选择器旁边的"复制版本"按钮（第330-334行）
  - [x] 保留已发布状态显示的"复制版本"按钮

- [x] Task 3: 前端 - 替换 confirm 为 AlertDialog
  - [x] 创建 ConfirmDialog 组件或使用 AlertDialog
  - [x] 替换 handleVersionChange 中的 confirm
  - [x] 替换 handleGoBack 中的 confirm
  - [x] 替换 useFlowActions.ts 中的 alert

- [x] Task 4: 验证和测试
  - [x] 运行前端 lint 检查
  - [x] 运行后端单元测试
  - [x] 运行后端构建

# Task Dependencies
- Task 2 和 Task 3 可以并行执行
- Task 4 依赖 Task 1-3
