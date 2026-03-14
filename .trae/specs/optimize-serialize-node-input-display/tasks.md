# Tasks

## 优化序列化节点输入属性显示
- [x] Task 1: 修改序列化节点视图显示逻辑
  - [x] SubTask 1.1: 在 `SerializeNodeView` 类中添加 `getNodeNameById` 方法
  - [x] SubTask 1.2: 修改 `getContentHtml` 方法中的输入显示逻辑
  - [x] SubTask 1.3: 将显示格式从 `节点属性: xxx` 改为 `节点名称.xxx`

## 验证
- [x] Task 2: 代码质量验证
  - [x] SubTask 2.1: 运行 `pnpm run lint` 检查代码规范
  - [x] SubTask 2.2: 运行 `pnpm run typecheck` 检查类型定义
  - [x] SubTask 2.3: 运行 `pnpm run test` 确保测试通过

# Task Dependencies
- [Task 2] depends on [Task 1]
