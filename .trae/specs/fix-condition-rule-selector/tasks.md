# Tasks

- [x] Task 1: 分析并诊断源属性选择器问题
  - [x] SubTask 1.1: 检查 SourceSelector 组件的渲染函数实现
  - [x] SubTask 1.2: 验证 upstreamNodes 数据是否正确传递
  - [x] SubTask 1.3: 检查 Popover 组件的交互逻辑

- [x] Task 2: 重构源属性选择器组件
  - [x] SubTask 2.1: 将 SourceSelector 从渲染函数改为模板语法
  - [x] SubTask 2.2: 确保级联选择逻辑正确工作
  - [x] SubTask 2.3: 添加无上游节点时的空状态提示

- [x] Task 3: 重构目标值选择器组件
  - [x] SubTask 3.1: 将 TargetSelector 从渲染函数改为模板语法
  - [x] SubTask 3.2: 确保节点属性选择功能正常工作
  - [x] SubTask 3.3: 确保类型切换功能正常工作

- [x] Task 4: 优化交互体验
  - [x] SubTask 4.1: 添加选择器的禁用状态样式
  - [x] SubTask 4.2: 优化 Popover 的打开/关闭状态管理
  - [x] SubTask 4.3: 添加加载状态提示

- [x] Task 5: 验证与测试
  - [x] SubTask 5.1: 验证源属性选择功能正常工作
  - [x] SubTask 5.2: 验证目标值节点属性选择功能正常工作
  - [x] SubTask 5.3: 验证目标值固定值输入功能正常工作
  - [x] SubTask 5.4: 运行类型检查确保无错误

# Task Dependencies

- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 1]
- [Task 4] depends on [Task 2, Task 3]
- [Task 5] depends on [Task 4]
