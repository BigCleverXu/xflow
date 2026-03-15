# Tasks

- [x] Task 1: 修改URL验证Schema支持节点引用
  - [x] SubTask 1.1: 在 `src/schemas/nodeSchema.ts` 中修改 `urlFieldSchema`，支持包含 `{{nodeId.fieldPath}}` 格式的URL
  - [ ] SubTask 1.2: 添加测试用例验证节点引用格式的URL能通过验证

- [x] Task 2: 实现验证错误实时清除机制
  - [x] SubTask 2.1: 在 `src/composables/useNodeValidation.ts` 中添加 `clearFieldError` 方法
  - [x] SubTask 2.2: 在 `src/components/node-config/NodeConfigFields.vue` 中，字段值更新时调用 `clearFieldError` 清除对应错误

- [x] Task 3: 运行类型检查和代码规范检查
  - [x] SubTask 3.1: 运行 `pnpm run typecheck` 确保类型正确
  - [x] SubTask 3.2: 运行 `pnpm run lint` 确保代码规范

# Task Dependencies
- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 1, Task 2]
