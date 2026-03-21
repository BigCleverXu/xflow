# Tasks - 提取 NodeRefEditor 可复用组件

- [x] Task 1: 创建 NodeRefEditor.vue 组件
  - [x] SubTask 1.1: 创建组件基础结构，包含 contenteditable div
  - [x] SubTask 1.2: 实现 Props 和 Emits 接口
  - [x] SubTask 1.3: 实现 parseContent 方法，支持解析 {{nodeId.fieldPath}} 格式

- [x] Task 2: 实现节点引用 span 标签渲染
  - [x] SubTask 2.1: 实现 initEditorContent 方法，渲染 span 标签
  - [x] SubTask 2.2: 使用节点中文 label 而非 ID 显示
  - [x] SubTask 2.3: span 设置 contenteditable="false"

- [x] Task 3: 实现节点引用插入和删除逻辑
  - [x] SubTask 3.1: 实现 handleInput 监听输入触发选择器
  - [x] SubTask 3.2: 实现 handleSelect 插入 span 标签
  - [x] SubTask 3.3: 实现 handleKeyDown 处理 Backspace/Delete 删除 span

- [x] Task 4: 实现 syncContentToModelValue 同步内容
  - [x] SubTask 4.1: 遍历 DOM 节点提取文本和引用
  - [x] SubTask 4.2: 合成 {{nodeId.fieldPath}} 格式输出

- [x] Task 5: 重构 UrlFieldSelector.vue
  - [x] SubTask 5.1: 移除 contenteditable div 相关代码
  - [x] SubTask 5.2: 引入并使用 NodeRefEditor 组件
  - [x] SubTask 5.3: 适配 upstreamNodes 格式传递

- [x] Task 6: 验证功能正确性
  - [x] SubTask 6.1: 验证文字输入正常
  - [x] SubTask 6.2: 验证节点选择器弹出
  - [x] SubTask 6.3: 验证 span 标签插入和中文显示
  - [x] SubTask 6.4: 验证 span 删除功能
  - [x] SubTask 6.5: 运行 lint 和 typecheck

# Task Dependencies
- Task 2 依赖 Task 1
- Task 3 依赖 Task 1
- Task 4 依赖 Task 1
- Task 5 依赖 Task 1, Task 2, Task 3, Task 4
- Task 6 依赖 Task 5