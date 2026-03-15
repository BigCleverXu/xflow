# Tasks

- [x] Task 1: 修复 ValueSourceSelector.vue 中的路径拼接逻辑
  - [x] SubTask 1.1: 修改 `selectOption` 函数，直接使用 `option.value` 作为 `fieldPath`

- [x] Task 2: 修复 UpstreamNodeSelector.vue 中的路径拼接逻辑
  - [x] SubTask 2.1: 修改 `selectOption` 函数，直接使用 `option.value` 作为 `fieldPath`

- [x] Task 3: 运行代码检查
  - [x] SubTask 3.1: 运行 `pnpm run typecheck` 确保类型正确
  - [x] SubTask 3.2: 运行 `pnpm run lint` 确保代码规范

# Task Dependencies
- Task 3 依赖 Task 1 和 Task 2
