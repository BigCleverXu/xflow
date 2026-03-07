# Tasks

- [x] Task 1: 修改前端保存逻辑
  - [x] SubTask 1.1: 修改 WorkflowEditor.vue 中的 handleSave 函数，移除版本创建逻辑
  - [x] SubTask 1.2: 修改 useFlowActions.ts，确保保存仅调用快照保存接口
  - [x] SubTask 1.3: 验证保存功能正常工作，不创建版本

- [x] Task 2: 修改后端保存逻辑
  - [x] SubTask 2.1: 修改 workflow-snapshot.service.ts，添加独立的快照保存方法（不关联版本）
  - [x] SubTask 2.2: 修改 workflow-snapshot.controller.ts，添加保存快照的独立接口
  - [x] SubTask 2.3: 验证后端保存接口不创建版本记录

- [x] Task 3: 修改发布逻辑
  - [x] SubTask 3.1: 修改 workflow.service.ts 中的 publish 方法，在发布时创建版本
  - [x] SubTask 3.2: 修改 workflow-version.service.ts，确保发布时正确生成版本号
  - [x] SubTask 3.3: 验证发布时创建版本并保存快照

- [x] Task 4: 添加编辑页面发布按钮
  - [x] SubTask 4.1: 在 WorkflowEditor.vue 工具栏添加"发布"按钮
  - [x] SubTask 4.2: 实现 handlePublish 函数，调用发布接口
  - [x] SubTask 4.3: 添加发布成功/失败的提示信息
  - [x] SubTask 4.4: 验证发布按钮样式与现有界面一致

- [x] Task 5: 添加前端单元测试
  - [x] SubTask 5.1: 为 WorkflowEditor.vue 添加发布按钮渲染测试
  - [x] SubTask 5.2: 为 handleSave 函数添加测试，验证不创建版本
  - [x] SubTask 5.3: 为 handlePublish 函数添加测试，验证发布流程
  - [x] SubTask 5.4: 运行前端测试确保全部通过

- [x] Task 6: 添加后端单元测试
  - [x] SubTask 6.1: 为 workflow.service.ts 的 publish 方法添加测试
  - [x] SubTask 6.2: 为 workflow-snapshot.service.ts 的独立保存方法添加测试
  - [x] SubTask 6.3: 添加测试验证保存不创建版本
  - [x] SubTask 6.4: 添加测试验证发布时创建版本
  - [x] SubTask 6.5: 运行后端测试确保全部通过

- [x] Task 7: 集成测试验证
  - [x] SubTask 7.1: 验证配置保存不创建版本
  - [x] SubTask 7.2: 验证发布时创建版本并生成版本号
  - [x] SubTask 7.3: 验证编辑页面发布按钮功能正常
  - [x] SubTask 7.4: 验证列表页面发布功能仍然正常

# Task Dependencies
- Task 2 依赖 Task 1（前端需要调用新的后端接口）
- Task 3 可以与 Task 1、Task 2 并行执行
- Task 4 依赖 Task 3（发布按钮需要调用发布接口）
- Task 5 依赖 Task 1、Task 4（测试需要依赖实现）
- Task 6 依赖 Task 2、Task 3（测试需要依赖实现）
- Task 7 依赖 Task 1-6（集成测试在所有功能完成后执行）
