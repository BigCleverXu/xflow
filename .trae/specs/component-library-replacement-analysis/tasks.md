# Tasks

- [x] Task 1: 创建 ContextMenu UI 组件
  - [x] SubTask 1.1: 创建 `src/components/ui/context-menu/` 目录结构
  - [x] SubTask 1.2: 实现 ContextMenuRoot.vue（基于 reka-ui ContextMenuRoot）
  - [x] SubTask 1.3: 实现 ContextMenuTrigger.vue
  - [x] SubTask 1.4: 实现 ContextMenuContent.vue
  - [x] SubTask 1.5: 实现 ContextMenuItem.vue
  - [x] SubTask 1.6: 实现 ContextMenuSeparator.vue
  - [x] SubTask 1.7: 创建 index.ts 导出文件

- [x] Task 2: 创建 Collapsible UI 组件
  - [x] SubTask 2.1: 创建 `src/components/ui/collapsible/` 目录结构
  - [x] SubTask 2.2: 实现 Collapsible.vue（基于 reka-ui CollapsibleRoot）
  - [x] SubTask 2.3: 实现 CollapsibleTrigger.vue
  - [x] SubTask 2.4: 实现 CollapsibleContent.vue
  - [x] SubTask 2.5: 创建 index.ts 导出文件

- [x] Task 3: 创建 Combobox UI 组件
  - [x] SubTask 3.1: 创建 `src/components/ui/combobox/` 目录结构
  - [x] SubTask 3.2: 实现 Combobox.vue（基于 reka-ui ComboboxRoot）
  - [x] SubTask 3.3: 实现 ComboboxInput.vue
  - [x] SubTask 3.4: 实现 ComboboxContent.vue
  - [x] SubTask 3.5: 实现 ComboboxItem.vue
  - [x] SubTask 3.6: 创建 index.ts 导出文件

- [x] Task 4: 创建 Badge UI 组件
  - [x] SubTask 4.1: 创建 `src/components/ui/badge/` 目录结构
  - [x] SubTask 4.2: 实现 Badge.vue（基于 reka-ui Badge）
  - [x] SubTask 4.3: 创建 index.ts 导出文件

- [x] Task 5: 创建 Tabs UI 组件
  - [x] SubTask 5.1: 创建 `src/components/ui/tabs/` 目录结构
  - [x] SubTask 5.2: 实现 Tabs.vue（基于 reka-ui TabsRoot）
  - [x] SubTask 5.3: 实现 TabsList.vue
  - [x] SubTask 5.4: 实现 TabsTrigger.vue
  - [x] SubTask 5.5: 实现 TabsContent.vue
  - [x] SubTask 5.6: 创建 index.ts 导出文件

- [x] Task 6: 重构 EdgeContextMenu 使用新的 ContextMenu 组件
  - [x] SubTask 6.1: 更新 EdgeContextMenu.vue 导入语句
  - [x] SubTask 6.2: 替换手动定位逻辑为 ContextMenu API
  - [x] SubTask 6.3: 移除自定义样式和动画代码
  - [x] SubTask 6.4: 测试右键菜单功能

- [x] Task 7: 重构 InputVariableItem 使用 Collapsible 组件
  - [x] SubTask 7.1: 更新 InputVariableItem.vue 导入语句
  - [x] SubTask 7.2: 替换手动的展开/折叠逻辑为 Collapsible
  - [x] SubTask 7.3: 移除 isExpanded ref 和 toggleExpanded 方法
  - [x] SubTask 7.4: 测试嵌套展开/折叠功能

- [x] Task 8: 重构 OutputVariableItem 使用 Collapsible 组件
  - [x] SubTask 8.1: 更新 OutputVariableItem.vue 导入语句
  - [x] SubTask 8.2: 替换手动的展开/折叠逻辑为 Collapsible
  - [x] SubTask 8.3: 移除 isExpanded ref 和 toggleExpanded 方法
  - [x] SubTask 8.4: 测试嵌套展开/折叠功能

- [x] Task 9: 重构 OutputPropertyItem 使用 Collapsible 组件
  - [x] SubTask 9.1: 更新 OutputPropertyItem.vue 导入语句
  - [x] SubTask 9.2: 替换手动的展开/折叠逻辑为 Collapsible
  - [x] SubTask 9.3: 移除 isExpanded ref 和 toggleExpanded 方法
  - [x] SubTask 9.4: 测试嵌套展开/折叠功能

- [ ] Task 10: 提取公共 EditableTable 组件（中优先级，后续实施）
  - [ ] SubTask 10.1: 分析 HeadersEditor、BodyParamsEditor、AuthParamsEditor 的共同模式
  - [ ] SubTask 10.2: 创建 `src/components/EditableTable.vue`
  - [ ] SubTask 10.3: 定义通用 Props 和 Events 接口
  - [ ] SubTask 10.4: 实现可配置的列渲染
  - [ ] SubTask 10.5: 重构 HeadersEditor 使用 EditableTable
  - [ ] SubTask 10.6: 重构 BodyParamsEditor 使用 EditableTable
  - [ ] SubTask 10.7: 重构 AuthParamsEditor 使用 EditableTable

- [ ] Task 11: 增强 ValueSourceSelector 使用 Combobox（中优先级，后续实施）
  - [ ] SubTask 11.1: 分析当前级联选择器实现
  - [ ] SubTask 11.2: 评估 Combobox 适配可行性
  - [ ] SubTask 11.3: 如果可行，重构 ValueSourceSelector 使用 Combobox
  - [ ] SubTask 11.4: 添加搜索和过滤功能
  - [ ] SubTask 11.5: 测试选择器功能

- [ ] Task 12: 更新组件文档（可选）
  - [ ] SubTask 12.1: 更新 `components.json` 配置（如需要）
  - [ ] SubTask 12.2: 创建组件使用文档
  - [ ] SubTask 12.3: 更新项目 README 中的组件库说明

- [x] Task 13: 运行测试和验证
  - [x] SubTask 13.1: 运行 `pnpm run lint` 检查代码规范
  - [x] SubTask 13.2: 运行 `pnpm run test` 执行单元测试
  - [x] SubTask 13.3: 手动测试所有重构的组件功能
  - [x] SubTask 13.4: 验证可访问性（键盘导航、屏幕阅读器）

- [x] Task 14: 生成最终分析报告
  - [x] SubTask 14.1: 汇总所有替换的组件
  - [x] SubTask 14.2: 记录代码行数减少情况
  - [x] SubTask 14.3: 记录性能改善情况
  - [x] SubTask 14.4: 记录可访问性改善情况
  - [x] SubTask 14.5: 生成实施建议文档

# Task Dependencies

- [Task 6] depends on [Task 1]
- [Task 7] depends on [Task 2]
- [Task 8] depends on [Task 2]
- [Task 9] depends on [Task 2]
- [Task 10] depends on [Task 7, Task 8, Task 9]
- [Task 11] depends on [Task 3]
- [Task 13] depends on [Task 1, Task 2, Task 3, Task 4, Task 5, Task 6, Task 7, Task 8, Task 9, Task 10, Task 11]
- [Task 14] depends on [Task 13]
