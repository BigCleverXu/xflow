# Tasks

- [x] Task 1: 创建通用配置区块组件 ConfigSection.vue
  - [x] SubTask 1.1: 创建 ConfigSection.vue 组件，封装白色背景卡片样式
  - [x] SubTask 1.2: 支持标题、描述插槽
  - [x] SubTask 1.3: 添加 hover 阴影过渡效果

- [x] Task 2: 创建头部组件 NodeConfigHeader.vue
  - [x] SubTask 2.1: 抽取节点颜色指示器逻辑
  - [x] SubTask 2.2: 抽取节点名称和类型显示
  - [x] SubTask 2.3: 集成帮助提示 Tooltip

- [x] Task 3: 创建底部操作组件 NodeConfigFooter.vue
  - [x] SubTask 3.1: 抽取保存和取消按钮
  - [x] SubTask 3.2: 处理加载状态和禁用状态

- [x] Task 4: 创建节点名称字段组件 NodeNameField.vue
  - [x] SubTask 4.1: 集成 FormField 组件
  - [x] SubTask 4.2: 实现实时校验逻辑
  - [x] SubTask 4.3: 显示校验错误信息

- [x] Task 5: 创建输出配置组件 OutputConfigSection.vue
  - [x] SubTask 5.1: 抽取输出数据类型选择器
  - [x] SubTask 5.2: 集成输出属性编辑器
  - [x] SubTask 5.3: 实现条件显示逻辑

- [x] Task 6: 创建动态配置字段组件 NodeConfigFields.vue
  - [x] SubTask 6.1: 实现字段类型动态渲染（text, number, select, boolean, textarea等）
  - [x] SubTask 6.2: 集成 FormField 实现各类型校验
  - [x] SubTask 6.3: 支持自定义字段组件（url-with-selector, retry-count, value-source-selector）

- [x] Task 7: 创建节点配置表单 Schema
  - [x] SubTask 7.1: 扩展 nodeSchema.ts 添加完整校验规则
  - [x] SubTask 7.2: 创建动态 Schema 生成函数
  - [x] SubTask 7.3: 支持不同节点类型的 Schema 配置

- [x] Task 8: 重构 useNodeValidation composable
  - [x] SubTask 8.1: 集成 vee-validate 的 useField 实现实时校验
  - [x] SubTask 8.2: 移除手动校验逻辑，使用 zod Schema
  - [x] SubTask 8.3: 保留类型匹配警告功能

- [x] Task 9: 重构 NodeConfig.vue 主组件
  - [x] SubTask 9.1: 引入拆分后的子组件
  - [x] SubTask 9.2: 使用 Form 组件包裹表单内容
  - [x] SubTask 9.3: 简化条件渲染逻辑
  - [x] SubTask 9.4: 保持对外接口不变

- [x] Task 10: 测试与验证
  - [x] SubTask 10.1: 测试所有节点类型的配置功能
  - [x] SubTask 10.2: 验证表单实时校验功能
  - [x] SubTask 10.3: 运行 lint 和 typecheck 检查

# Task Dependencies
- [Task 4] depends on [Task 7]
- [Task 6] depends on [Task 7]
- [Task 8] depends on [Task 7]
- [Task 9] depends on [Task 1, Task 2, Task 3, Task 4, Task 5, Task 6, Task 8]
- [Task 10] depends on [Task 9]
