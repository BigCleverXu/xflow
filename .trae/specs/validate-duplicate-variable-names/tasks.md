# Tasks

- [x] Task 1: 在 InputVariablesEditor.vue 中实现变量名重复检测
  - [x] SubTask 1.1: 创建检测重复变量名的 computed 函数，支持递归检测嵌套属性
  - [x] SubTask 1.2: 将重复变量名列表传递给 InputVariableItem 组件

- [x] Task 2: 在 OutputVariablesEditor.vue 中实现变量名重复检测
  - [x] SubTask 2.1: 创建检测重复变量名的 computed 函数，支持递归检测嵌套属性
  - [x] SubTask 2.2: 将重复变量名列表传递给 OutputVariableItem 组件

- [x] Task 3: 在 InputVariableItem.vue 中显示重复变量名错误
  - [x] SubTask 3.1: 接收重复变量名列表 prop
  - [x] SubTask 3.2: 判断当前变量是否重复
  - [x] SubTask 3.3: 显示红色边框和错误提示文字

- [x] Task 4: 在 OutputVariableItem.vue 中显示重复变量名错误
  - [x] SubTask 4.1: 接收重复变量名列表 prop
  - [x] SubTask 4.2: 判断当前变量是否重复
  - [x] SubTask 4.3: 显示红色边框和错误提示文字

- [x] Task 5: 在 NodeConfig.vue 中阻止存在重复变量名时保存
  - [x] SubTask 5.1: 添加变量名重复检测验证
  - [x] SubTask 5.2: 存在重复时禁用保存按钮并显示错误提示

# Task Dependencies
- Task 3 依赖 Task 1
- Task 4 依赖 Task 2
- Task 5 依赖 Task 1 和 Task 2
