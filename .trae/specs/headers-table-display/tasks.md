# Tasks

- [x] Task 1: 添加 shadcn-vue Table 组件
  - [x] SubTask 1.1: 创建 Table.vue 组件
  - [x] SubTask 1.2: 创建 TableHeader.vue 组件
  - [x] SubTask 1.3: 创建 TableBody.vue 组件
  - [x] SubTask 1.4: 创建 TableRow.vue 组件
  - [x] SubTask 1.5: 创建 TableHead.vue 组件
  - [x] SubTask 1.6: 创建 TableCell.vue 组件
  - [x] SubTask 1.7: 创建 index.ts 导出文件

- [x] Task 2: 重构 HeadersEditor.vue 使用表格布局
  - [x] SubTask 2.1: 引入 Table 组件
  - [x] SubTask 2.2: 实现表头（键名、值、操作）
  - [x] SubTask 2.3: 实现表格行渲染
  - [x] SubTask 2.4: 实现空状态显示
  - [x] SubTask 2.5: 保持数据绑定和事件处理

- [x] Task 3: 重构 HeaderItem.vue 为表格行组件
  - [x] SubTask 3.1: 移除卡片样式，使用表格单元格布局
  - [x] SubTask 3.2: 实现行内编辑功能
  - [x] SubTask 3.3: 保持预设选项和自定义输入功能

- [x] Task 4: 功能测试验证
  - [x] SubTask 4.1: 测试表格显示正常
  - [x] SubTask 4.2: 测试行内编辑功能
  - [x] SubTask 4.3: 测试添加和删除请求头
  - [x] SubTask 4.4: 运行 pnpm lint 无错误

# Task Dependencies
- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 1]
- [Task 4] depends on [Task 2, Task 3]
