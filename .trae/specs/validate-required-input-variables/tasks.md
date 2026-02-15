# Tasks

- [x] Task 1: 扩展 InputVariable 接口
  - [x] SubTask 1.1: 在 InputVariable 接口中添加 `value` 字段，用于存储用户填写的值

- [x] Task 2: 创建输入变量填写弹窗组件
  - [x] SubTask 2.1: 创建 `InputVariablesDialog.vue` 组件，用于在执行前填写变量值
  - [x] SubTask 2.2: 根据变量类型显示不同的输入控件（文本框、数字输入、JSON编辑器等）
  - [x] SubTask 2.3: 验证必填变量是否已填值，未填值时禁用执行按钮

- [x] Task 3: 修改开始节点执行器
  - [x] SubTask 3.1: 修改 `executeStartNode` 函数，根据 `inputVariables` 构建输出数据
  - [x] SubTask 3.2: 验证必填变量是否有值

- [x] Task 4: 集成到流程编辑器
  - [x] SubTask 4.1: 在 App.vue 中添加输入变量弹窗
  - [x] SubTask 4.2: 点击运行按钮时，如果存在输入变量则显示弹窗
  - [x] SubTask 4.3: 用户确认后执行工作流

# Task Dependencies
- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 1]
- [Task 4] depends on [Task 2, Task 3]
