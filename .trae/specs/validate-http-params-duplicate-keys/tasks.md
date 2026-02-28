# Tasks

- [x] Task 1: 在 useNodeConfig.ts 中添加HTTP请求参数重复检测
  - [x] SubTask 1.1: 添加 `findDuplicateKeys` 辅助函数检测重复键名
  - [x] SubTask 1.2: 添加 `hasDuplicateHeaders` computed 属性检测请求头重复
  - [x] SubTask 1.3: 添加 `hasDuplicateBodyParams` computed 属性检测请求体参数重复
  - [x] SubTask 1.4: 在 return 中导出新增的 computed 属性

- [x] Task 2: 在 NodeConfig.vue 中使用重复检测并阻止保存
  - [x] SubTask 2.1: 从 useNodeConfig 解构出 `hasDuplicateHeaders` 和 `hasDuplicateBodyParams`
  - [x] SubTask 2.2: 添加 `hasDuplicateHttpParams` computed 属性
  - [x] SubTask 2.3: 在保存按钮禁用条件中添加 `hasDuplicateHttpParams`
  - [x] SubTask 2.4: 在请求头编辑器区域下方显示重复警告提示
  - [x] SubTask 2.5: 在请求体参数编辑器区域下方显示重复警告提示

# Task Dependencies
- Task 2 依赖 Task 1
