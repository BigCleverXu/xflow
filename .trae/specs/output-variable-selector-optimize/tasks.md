# Tasks

- [x] Task 1: 重构 OutputVariableItem 组件的值来源选择器
  - [x] SubTask 1.1: 添加模式切换按钮（固定值/节点属性模式）
  - [x] SubTask 1.2: 实现固定值输入框组件
  - [x] SubTask 1.3: 重构上游节点选择 Popover 组件
  - [x] SubTask 1.4: 添加值来源显示和清除功能

- [x] Task 2: 优化视觉样式与交互体验
  - [x] SubTask 2.1: 实现模式切换按钮的视觉反馈（图标、颜色）
  - [x] SubTask 2.2: 优化选择器的边框和背景颜色状态
  - [x] SubTask 2.3: 确保与 ValueSourceSelector 组件的视觉一致性

- [x] Task 3: 更新类型定义和数据绑定
  - [x] SubTask 3.1: 确保 InputVariable 类型支持 isFixedValue 和 fixedValue 字段
  - [x] SubTask 3.2: 实现模式切换时的数据转换逻辑

- [x] Task 4: 测试与验证
  - [x] SubTask 4.1: 验证模式切换功能正常工作
  - [x] SubTask 4.2: 验证上游节点选择功能正常工作
  - [x] SubTask 4.3: 验证固定值输入功能正常工作
  - [x] SubTask 4.4: 验证视觉样式与 ValueSourceSelector 一致

# Task Dependencies
- Task 2 依赖 Task 1 完成
- Task 3 与 Task 1 并行进行
- Task 4 依赖 Task 1、Task 2、Task 3 全部完成
