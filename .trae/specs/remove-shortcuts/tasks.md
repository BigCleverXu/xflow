# Tasks

- [x] Task 1: 删除 LogicFlow 键盘功能配置
  - [x] SubTask 1.1: 在 FlowEditor.vue 中移除或禁用 `keyboard: { enabled: true }` 配置

- [x] Task 2: 删除全局键盘事件监听器
  - [x] SubTask 2.1: 删除 FlowEditor.vue 中的 `handleKeyDown` 函数
  - [x] SubTask 2.2: 删除 `onMounted` 中的 `window.addEventListener('keydown', handleKeyDown)`
  - [x] SubTask 2.3: 删除 `onBeforeUnmount` 中的 `window.removeEventListener('keydown', handleKeyDown)`

- [x] Task 3: 删除 FlowToolbar 中的快捷键提示
  - [x] SubTask 3.1: 修改保存按钮的 title，移除 `(Ctrl+S)` 提示
  - [x] SubTask 3.2: 修改放大按钮的 title，移除 `(Ctrl++)` 提示
  - [x] SubTask 3.3: 修改缩小按钮的 title，移除 `(Ctrl+-)` 提示
  - [x] SubTask 3.4: 修改删除按钮的 title，移除 `(Delete)` 提示

# Task Dependencies
无依赖关系，所有任务可以按顺序执行
