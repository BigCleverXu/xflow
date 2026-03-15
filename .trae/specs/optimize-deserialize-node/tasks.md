# Tasks

- [x] Task 1: 修改 OutputTypeEditor 组件移除重复标题
  - [x] SubTask 1.1: 添加 `showTitle` prop，默认为 `true` 保持向后兼容
  - [x] SubTask 1.2: 根据 `showTitle` prop 条件渲染标题区域

- [x] Task 2: 为 ValueSourceSelector 添加类型过滤功能
  - [x] SubTask 2.1: 添加 `allowedDataTypes` prop，类型为 `DataType[] | undefined`
  - [x] SubTask 2.2: 修改 `buildCascaderOptions` 函数支持类型过滤参数
  - [x] SubTask 2.3: 在 `useUpstreamNodes.ts` 中添加过滤逻辑
  - [x] SubTask 2.4: 过滤节点属性选择器中的选项

- [x] Task 3: 更新 nodeConfigSchemas 配置
  - [x] SubTask 3.1: 为 `ConfigField` 类型添加 `allowedDataTypes` 可选字段
  - [x] SubTask 3.2: 为 `deserialize-node` 的 `inputValue` 字段配置 `allowedDataTypes: [DataType.STRING]`

- [x] Task 4: 更新 NodeConfigFields 组件传递类型过滤配置
  - [x] SubTask 4.1: 将 `field.allowedDataTypes` 传递给 `ValueSourceSelector` 组件
  - [x] SubTask 4.2: 为 `output-type-editor` 类型字段设置 `showTitle: false`

- [x] Task 5: 运行代码检查和测试
  - [x] SubTask 5.1: 运行 `pnpm run typecheck` 确保类型正确
  - [x] SubTask 5.2: 运行 `pnpm run lint` 确保代码规范

# Task Dependencies
- Task 2 依赖 Task 3 (需要先定义 `allowedDataTypes` 字段)
- Task 4 依赖 Task 1, Task 2, Task 3
- Task 5 依赖 Task 1, Task 2, Task 3, Task 4
