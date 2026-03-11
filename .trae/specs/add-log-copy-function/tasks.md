# Tasks

- [x] Task 1: 添加复制按钮到弹窗界面
  - [x] SubTask 1.1: 在弹窗标题栏添加复制按钮图标
  - [x] SubTask 1.2: 确保按钮样式与其他按钮一致

- [x] Task 2: 实现复制逻辑
  - [x] SubTask 2.1: 创建格式化日志内容的函数，整合基础信息、消息内容和元数据
  - [x] SubTask 2.2: 实现复制到剪贴板的功能，支持Clipboard API和降级方案
  - [x] SubTask 2.3: 添加复制成功/失败的toast提示

- [x] Task 3: 确保兼容性和交互
  - [x] SubTask 3.1: 测试主流浏览器兼容性（使用Clipboard API + document.execCommand降级方案）
  - [x] SubTask 3.2: 确保复制操作不影响弹窗其他功能

# Task Dependencies
- Task 2 依赖 Task 1（需要先有按钮）
- Task 3 依赖 Task 1、Task 2
