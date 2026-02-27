# Tasks
- [x] Task 1: 分析 HeadersEditor 和 BodyParamsEditor 的交互差异：理解两种编辑器的交互模式区别
- [x] Task 2: 移除 editingId 状态管理：删除 editingId 相关的所有代码
- [x] Task 3: 修改模板结构：移除 v-if="editingId === header.id" 条件，直接显示编辑控件
- [x] Task 4: 简化操作列：移除编辑/完成按钮，只保留删除按钮
- [x] Task 5: 验证修改效果：运行 lint 确保代码正确

# Task Dependencies
- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 2]
- [Task 4] depends on [Task 3]
- [Task 5] depends on [Task 4]
