# Tasks

## 修复序列化节点输出类型
- [x] Task 1: 修改序列化节点输出数据类型
  - [x] SubTask 1.1: 将 `getDefaultOutputDataType()` 返回值从 `DataType.STRING` 改为 `DataType.OBJECT`
  - [x] SubTask 1.2: 将 `nodeRegistry.registerNode` 中的 `outputDataType` 从 `DataType.STRING` 改为 `DataType.OBJECT`

## 验证
- [x] Task 2: 代码质量验证
  - [x] SubTask 2.1: 运行 `pnpm run lint` 检查代码规范
  - [x] SubTask 2.2: 运行 `pnpm run typecheck` 检查类型定义
  - [x] SubTask 2.3: 运行 `pnpm run test` 确保测试通过

# Task Dependencies
- [Task 2] depends on [Task 1]
