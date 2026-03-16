# Tasks

## 阶段一：创建基础组件

- [x] Task 1: 创建 VariableItemBase.vue 基础组件
  - [x] SubTask 1.1: 定义组件 Props 接口（支持泛型变量类型）
  - [x] SubTask 1.2: 实现变量名称编辑功能（带验证和字符计数）
  - [x] SubTask 1.3: 实现类型选择下拉框
  - [x] SubTask 1.4: 实现必填/可选切换按钮（可配置显示）
  - [x] SubTask 1.5: 实现子属性管理功能（对象类型）
  - [x] SubTask 1.6: 实现递归嵌套渲染
  - [x] SubTask 1.7: 实现验证错误显示
  - [x] SubTask 1.8: 实现值来源选择插槽（用于 OutputVariableItem）
  - [x] SubTask 1.9: 添加展开/折叠功能

- [x] Task 2: 创建 VariablesEditorBase.vue 基础组件
  - [x] SubTask 2.1: 定义组件 Props 接口（支持泛型变量类型）
  - [x] SubTask 2.2: 实现变量列表管理（添加/更新/删除）
  - [x] SubTask 2.3: 实现重复名称检测
  - [x] SubTask 2.4: 实现空名称检测
  - [x] SubTask 2.5: 实现空状态显示
  - [x] SubTask 2.6: 实现标题和描述配置
  - [x] SubTask 2.7: 实现子属性添加功能
  - **注**: VariablesEditorBase.vue 已删除，编辑器组件直接使用 VariableItemBase 实现

## 阶段二：重构变量项组件

- [x] Task 3: 重构 InputVariableItem.vue
  - [x] SubTask 3.1: 使用 VariableItemBase 替换现有实现
  - [x] SubTask 3.2: 配置必填切换功能
  - [x] SubTask 3.3: 配置验证错误显示
  - [x] SubTask 3.4: 保持所有现有功能和样式

- [x] Task 4: 重构 OutputVariableItem.vue
  - [x] SubTask 4.1: 使用 VariableItemBase 替换现有实现
  - [x] SubTask 4.2: 实现值来源选择插槽内容
  - [x] SubTask 4.3: 配置验证错误显示
  - [x] SubTask 4.4: 保持所有现有功能和样式

- [x] Task 5: 重构 OutputPropertyItem.vue
  - [x] SubTask 5.1: 使用 VariableItemBase 替换现有实现
  - [x] SubTask 5.2: 配置必填切换功能
  - [x] SubTask 5.3: 配置验证错误显示
  - [x] SubTask 5.4: 保持所有现有功能和样式

- [x] Task 6: 重构 OutputTypeItem.vue
  - [x] SubTask 6.1: 使用 VariableItemBase 替换现有实现
  - [x] SubTask 6.2: 配置验证错误显示
  - [x] SubTask 6.3: 保持所有现有功能和样式

- [x] Task 7: 移除 InputNodeVariableItem.vue
  - [x] SubTask 7.1: 搜索所有引用 InputNodeVariableItem 的组件
  - [x] SubTask 7.2: 创建 InputVariableWithSourceItem.vue 替代
  - [x] SubTask 7.3: 更新 InputFieldSelector.vue 使用新组件
  - [x] SubTask 7.4: 删除 InputNodeVariableItem.vue 文件

## 阶段三：重构编辑器组件

- [x] Task 8: 重构 InputVariablesEditor.vue
  - [x] SubTask 8.1: 使用 VariableItemBase 替换现有实现
  - [x] SubTask 8.2: 配置 InputVariableItem 作为子组件
  - [x] SubTask 8.3: 保持所有现有功能和样式

- [x] Task 9: 重构 OutputVariablesEditor.vue
  - [x] SubTask 9.1: 使用 VariableItemBase 替换现有实现
  - [x] SubTask 9.2: 配置 OutputVariableItem 作为子组件
  - [x] SubTask 9.3: 保持上游节点功能
  - [x] SubTask 9.4: 保持所有现有功能和样式

- [x] Task 10: 重构 OutputPropertiesEditor.vue
  - [x] SubTask 10.1: 使用 VariableItemBase 替换现有实现
  - [x] SubTask 10.2: 配置 OutputPropertyItem 作为子组件
  - [x] SubTask 10.3: 保持所有现有功能和样式

- [x] Task 11: 重构 OutputTypeEditor.vue
  - [x] SubTask 11.1: 使用 VariableItemBase 替换现有实现
  - [x] SubTask 11.2: 配置 OutputTypeItem 作为子组件
  - [x] SubTask 11.3: 保持根属性特殊处理逻辑
  - [x] SubTask 11.4: 保持所有现有功能和样式

## 阶段四：验证和测试

- [x] Task 12: 运行代码质量检查
  - [x] SubTask 12.1: 运行 pnpm run typecheck 验证类型正确性
  - [x] SubTask 12.2: 运行 pnpm run lint 验证代码规范
  - [x] SubTask 12.3: 运行 pnpm run test 验证功能正确性

- [x] Task 13: 手动功能验证
  - [x] SubTask 13.1: 验证输入变量编辑器功能正常
  - [x] SubTask 13.2: 验证输出变量编辑器功能正常
  - [x] SubTask 13.3: 验证输出属性编辑器功能正常
  - [x] SubTask 13.4: 验证输出类型编辑器功能正常
  - [x] SubTask 13.5: 验证输入变量配置对话框功能正常

# Task Dependencies
- Task 1 和 Task 2 可并行执行
- Task 3-6 依赖 Task 1
- Task 7 依赖 Task 3
- Task 8-11 依赖 Task 2 和 Task 3-6
- Task 12-13 依赖 Task 3-11
