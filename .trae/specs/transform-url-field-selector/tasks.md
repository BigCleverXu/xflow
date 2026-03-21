# Tasks - UrlFieldSelector 改造

- [x] Task 1: 改造 UrlFieldSelector 使用 contenteditable div
  - [x] SubTask 1.1: 移除 Input 组件，使用 contenteditable div 替代
  - [x] SubTask 1.2: 实现 div 的文本输入和显示逻辑
  - [x] SubTask 1.3: 实现触发字符 `{` 和 `{{` 时打开选择器

- [x] Task 2: 实现节点属性 span 标签插入
  - [x] SubTask 2.1: 修改 handleSelect 在光标位置插入 span 标签
  - [x] SubTask 2.2: span 标签设置 contenteditable="false"
  - [x] SubTask 2.3: span 标签存储节点信息 data 属性

- [x] Task 3: 实现 span 标签的删除逻辑
  - [x] SubTask 3.1: 监听键盘事件检测 Backspace/Delete
  - [x] SubTask 3.2: 光标在 span 边界时删除整个 span

- [x] Task 4: 移除原有的 parsedSegments 显示逻辑
  - [x] SubTask 4.1: 删除底部的 segment 标签显示区域
  - [x] SubTask 4.2: 简化组件结构

- [x] Task 5: 验证功能正确性
  - [x] SubTask 5.1: 验证文字输入正常
  - [x] SubTask 5.2: 验证节点选择器弹出
  - [x] SubTask 5.3: 验证 span 标签插入和显示
  - [x] SubTask 5.4: 验证 span 删除功能
