# Tasks

- [x] Task 1: 在工作流列表添加"查看日志"按钮
  - [x] SubTask 1.1: 在 WorkflowList.vue 操作列添加"查看日志"按钮
  - [x] SubTask 1.2: 实现点击按钮跳转至执行列表页面的逻辑
  - [x] SubTask 1.3: 调整操作列按钮布局，确保按钮排列合理

- [x] Task 2: 优化执行列表页面
  - [x] SubTask 2.1: 添加执行时长计算和显示功能
  - [x] SubTask 2.2: 添加分页功能（分页控件、分页逻辑）
  - [x] SubTask 2.3: 确保执行记录按开始时间倒序排列

- [x] Task 3: 优化执行详情页面日志展示
  - [x] SubTask 3.1: 确保日志按时间倒序展示

- [x] Task 4: 编写测试用例
  - [x] SubTask 4.1: 为"查看日志"按钮添加单元测试
  - [x] SubTask 4.2: 为执行列表分页功能添加测试

# Task Dependencies
- Task 2 依赖 Task 1（执行列表页面优化需要在跳转后正常工作）
- Task 4 依赖 Task 1、Task 2、Task 3（测试需要在功能实现后编写）
