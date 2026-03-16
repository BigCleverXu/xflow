# Tasks

## 阶段一：创建统一组件

- [x] Task 1: 创建 VariableItem.vue 统一组件
  - [x] SubTask 1.1: 定义组件 Props 接口（支持 namePlaceholder、showRequired 配置）
  - [x] SubTask 1.2: 实现 createChild 工厂函数配置
  - [x] SubTask 1.3: 使用 VariableItemBase 作为基础
  - [x] SubTask 1.4: 添加 JSDoc 文档说明用途

- [x] Task 2: 创建 VariableItemWithSource.vue 统一组件
  - [x] SubTask 2.1: 定义组件 Props 接口（支持两种 upstreamNodes 获取方式）
  - [x] SubTask 2.2: 实现自动获取 upstreamNodes 的逻辑（当传入 lf 和 nodeId 时）
  - [x] SubTask 2.3: 实现直接使用传入的 upstreamNodes（当传入数组时）
  - [x] SubTask 2.4: 使用 VariableItemBase 作为基础
  - [x] SubTask 2.5: 添加 JSDoc 文档说明用途

## 阶段二：更新编辑器组件引用

- [x] Task 3: 更新 InputVariablesEditor.vue
  - [x] SubTask 3.1: 导入 VariableItem 替代 InputVariableItem
  - [x] SubTask 3.2: 更新模板中的组件引用
  - [x] SubTask 3.3: 配置 namePlaceholder 为"变量名称"
  - [x] SubTask 3.4: 配置 showRequired 为 true

- [x] Task 4: 更新 OutputVariablesEditor.vue
  - [x] SubTask 4.1: 导入 VariableItemWithSource 替代 OutputVariableItem
  - [x] SubTask 4.2: 更新模板中的组件引用
  - [x] SubTask 4.3: 移除 useUpstreamNodes 调用（组件内部处理）

- [x] Task 5: 更新 OutputPropertiesEditor.vue
  - [x] SubTask 5.1: 导入 VariableItem 替代 OutputPropertyItem
  - [x] SubTask 5.2: 更新模板中的组件引用
  - [x] SubTask 5.3: 配置 namePlaceholder 为"属性名称"
  - [x] SubTask 5.4: 配置 showRequired 为 true

- [x] Task 6: 更新 OutputTypeEditor.vue
  - [x] SubTask 6.1: 导入 VariableItem 替代 OutputTypeItem
  - [x] SubTask 6.2: 更新模板中的组件引用
  - [x] SubTask 6.3: 配置 namePlaceholder 为"属性名称"
  - [x] SubTask 6.4: 配置 showRequired 为 false

- [x] Task 7: 更新 InputFieldSelector.vue
  - [x] SubTask 7.1: 导入 VariableItemWithSource 替代 InputVariableWithSourceItem
  - [x] SubTask 7.2: 更新模板中的组件引用

## 阶段三：移除冗余组件

- [x] Task 8: 删除冗余组件文件
  - [x] SubTask 8.1: 删除 InputVariableItem.vue
  - [x] SubTask 8.2: 删除 OutputPropertyItem.vue
  - [x] SubTask 8.3: 删除 OutputTypeItem.vue
  - [x] SubTask 8.4: 删除 InputVariableWithSourceItem.vue
  - [x] SubTask 8.5: 删除 OutputVariableItem.vue

## 阶段四：验证和测试

- [x] Task 9: 运行代码质量检查
  - [x] SubTask 9.1: 运行 pnpm run typecheck 验证类型正确性
  - [x] SubTask 9.2: 运行 pnpm run lint 验证代码规范
  - [x] SubTask 9.3: 运行 pnpm run test 验证功能正确性

- [x] Task 10: 手动功能验证
  - [x] SubTask 10.1: 验证输入变量编辑器功能正常
  - [x] SubTask 10.2: 验证输出变量编辑器功能正常
  - [x] SubTask 10.3: 验证输出属性编辑器功能正常
  - [x] SubTask 10.4: 验证输出类型编辑器功能正常
  - [x] SubTask 10.5: 验证输入字段选择器功能正常
  - [x] SubTask 10.6: 验证变量配置对话框功能正常

# Task Dependencies
- Task 1 和 Task 2 可并行执行
- Task 3-7 依赖 Task 1 和 Task 2
- Task 8 依赖 Task 3-7
- Task 9-10 依赖 Task 8
