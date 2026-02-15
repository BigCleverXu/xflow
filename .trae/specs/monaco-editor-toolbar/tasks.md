# Tasks

- [x] Task 1: 移除保存按钮
  - [x] SubTask 1.1: 从EditorToolbar.vue中删除保存按钮及相关代码
  - [x] SubTask 1.2: 从MonacoEditor.vue中移除保存事件相关处理

- [x] Task 2: 简化语言选择器
  - [x] SubTask 2.1: 在types.ts中更新LANGUAGE_OPTIONS，仅保留JavaScript和JSON
  - [x] SubTask 2.2: 验证语言切换功能正常工作

- [x] Task 3: 改用数字输入框调整字体大小
  - [x] SubTask 3.1: 将字体大小按钮替换为Input组件
  - [x] SubTask 3.2: 实现输入验证（范围10-24）
  - [x] SubTask 3.3: 处理输入事件更新字体大小

- [x] Task 4: 修复主题切换即时生效
  - [x] SubTask 4.1: 检查当前主题切换逻辑
  - [x] SubTask 4.2: 修复主题切换需要两次点击的问题

- [x] Task 5: 构建验证
  - [x] SubTask 5.1: 运行TypeScript类型检查
  - [x] SubTask 5.2: 运行项目构建

# Task Dependencies
- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 1]
- [Task 4] depends on [Task 1]
