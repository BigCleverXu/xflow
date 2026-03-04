# Tasks

- [x] Task 1: 更新动画配置常量
  - [x] SubTask 1.1: 在 `src/config/ui.ts` 中添加菜单动画相关配置（进入/退出时长、缓动函数）
  - [x] SubTask 1.2: 添加连接线删除动画配置（删除时长、闪烁时长）
  - [x] SubTask 1.3: 添加菜单项 stagger 延迟配置

- [x] Task 2: 添加 CSS 动画 Keyframes
  - [x] SubTask 2.1: 在 `src/styles/main.css` 中添加基础动画 keyframes（fadeIn, fadeOut, scaleIn, scaleOut）
  - [x] SubTask 2.2: 添加菜单专用动画 keyframes（menuSlideIn, menuSlideOut）
  - [x] SubTask 2.3: 添加连接线删除动画 keyframes（edgeDeleteFlash, edgeDissolve）

- [x] Task 3: 增强节点菜单动画
  - [x] SubTask 3.1: 修改 `BaseNodeView.ts` 中的菜单进入动画，使用缩放+淡入组合效果
  - [x] SubTask 3.2: 实现菜单退出动画（当前直接隐藏，需添加淡出缩放效果）
  - [x] SubTask 3.3: 为菜单项添加 stagger 延迟出现效果
  - [x] SubTask 3.4: 使用 CSS 变量和配置常量替代硬编码的动画参数

- [x] Task 4: 增强连接线删除动画
  - [x] SubTask 4.1: 修改 `useLogicFlow.ts` 中的 `deleteEdgeWithFeedback` 函数
  - [x] SubTask 4.2: 添加闪烁警示效果阶段
  - [x] SubTask 4.3: 添加虚线化和溶解消失效果阶段
  - [x] SubTask 4.4: 优化动画时序和视觉层次

- [x] Task 5: 增强右键菜单组件动画
  - [x] SubTask 5.1: 优化 `EdgeContextMenu.vue` 的进入动画效果
  - [x] SubTask 5.2: 添加退出动画效果（使用 Vue Transition）
  - [x] SubTask 5.3: 添加阴影扩散效果

# Task Dependencies
- [Task 2] depends on [Task 1] - CSS 动画需要使用配置常量
- [Task 3] depends on [Task 1, Task 2] - 菜单动画实现需要配置和 keyframes
- [Task 4] depends on [Task 1, Task 2] - 连接线删除动画需要配置和 keyframes
- [Task 5] depends on [Task 2] - 右键菜单动画需要 keyframes
