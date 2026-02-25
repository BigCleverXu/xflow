# Tasks

- [x] Task 1: 重构 InputVariableItem.vue 为单行紧凑布局
  - [x] SubTask 1.1: 将变量名称、类型选择、必填状态整合到单行
  - [x] SubTask 1.2: 实现拖拽手柄和展开/折叠按钮的单行布局
  - [x] SubTask 1.3: 优化子属性缩进样式，使用左侧连接线指示层级
  - [x] SubTask 1.4: 移除卡片边框，改用行分隔线或交替背景色

- [x] Task 2: 重构 OutputVariableItem.vue 为单行紧凑布局
  - [x] SubTask 2.1: 将变量名称、类型选择、必填状态、值来源整合到单行
  - [x] SubTask 2.2: 实现拖拽手柄和展开/折叠按钮的单行布局
  - [x] SubTask 2.3: 优化子属性缩进样式，保持与 InputVariableItem 一致
  - [x] SubTask 2.4: 优化值来源选择器的单行显示

- [x] Task 3: 更新父组件布局适配
  - [x] SubTask 3.1: 更新 InputVariablesEditor.vue 的列表样式
  - [x] SubTask 3.2: 更新 OutputVariablesEditor.vue 的列表样式

# Task Dependencies
- Task 2 依赖 Task 1（保持样式一致性）
- Task 3 依赖 Task 1 和 Task 2
