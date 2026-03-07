# Tasks

- [x] Task 1: 修复 WorkflowEditor.vue 中的 rename 方法调用错误
  - [x] 将 `lfInstance.value.rename(node.id, node.text?.value || node.id)` 替换为 `lfInstance.value.updateText(node.id, node.text?.value || node.id)`
  - [x] 运行 lint 检查确保代码正确

# Task Dependencies
无依赖
