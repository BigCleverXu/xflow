# Tasks

- [x] Task 1: 修复 useNodeConfig.ts 中的重复检测逻辑
  - [x] SubTask 1.1: 修改 `findDuplicateVariableIds` 函数，采用层级化检测策略
  - [x] SubTask 1.2: 确保递归检测子层级时，每个层级独立检测

- [x] Task 2: 修复 OutputVariablesEditor.vue 中的重复检测逻辑
  - [x] SubTask 2.1: 修改 `duplicateVariableIds` 计算属性中的 `checkDuplicates` 函数
  - [x] SubTask 2.2: 确保递归调用时每个层级使用独立的 nameMap

- [x] Task 3: 验证修复效果
  - [x] SubTask 3.1: 运行现有测试确保无回归
  - [x] SubTask 3.2: 手动验证不同层级同名属性场景

# Task Dependencies
- Task 2 依赖 Task 1（保持一致的实现方式）
- Task 3 依赖 Task 1 和 Task 2
