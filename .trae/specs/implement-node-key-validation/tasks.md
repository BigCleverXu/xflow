# Tasks

- [x] Task 1: 增强节点名称验证规则

  - [x] SubTask 1.1: 修改 `src/schemas/nodeSchema.ts` 中的 `nodeNameSchema`，更新错误提示信息为"节点 key 名称为必填属性，请补充完整"
  - [x] SubTask 1.2: 确保验证规则包含空字符串和纯空白字符的检查

- [x] Task 2: 更新节点验证逻辑

  - [x] SubTask 2.1: 在 `src/composables/useNodeValidation.ts` 中增强 `validateNodeName` 方法，确保使用新的错误提示
  - [x] SubTask 2.2: 在 `validateConfig` 方法中优先校验节点名称，确保名称为空时阻止保存

- [x] Task 3: 优化节点配置界面错误提示

  - [x] SubTask 3.1: 在 `src/components/NodeConfig.vue` 中确保节点名称输入框显示正确的错误提示
  - [x] SubTask 3.2: 添加视觉反馈，当校验失败时输入框显示红色边框

- [x] Task 4: 确保节点创建时的默认名称

  - [x] SubTask 4.1: 在 `src/composables/useNodeLibrary.ts` 的 `createNodeConfig` 方法中，确保节点创建时有非空的默认名称

- [x] Task 5: 添加单元测试
  - [x] SubTask 5.1: 创建 `tests/composables/useNodeValidation.test.ts` 测试文件
  - [x] SubTask 5.2: 测试节点名称为空时的校验逻辑
  - [x] SubTask 5.3: 测试节点名称仅包含空白字符时的校验逻辑
  - [x] SubTask 5.4: 测试节点名称校验失败时的错误提示信息
  - [x] SubTask 5.5: 测试有效节点名称通过校验的场景

# Task Dependencies

- Task 2 依赖于 Task 1
- Task 3 依赖于 Task 2
- Task 5 依赖于 Task 1, Task 2
