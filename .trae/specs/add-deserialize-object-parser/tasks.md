# Tasks

- [x] Task 1: 在 OutputTypeEditor.vue 添加解析图标按钮和 Monaco 编辑器弹窗
  - [x] SubTask 1.1: 导入 MonacoEditor 组件和相关图标
  - [x] SubTask 1.2: 添加解析按钮（使用 Scan 图标）
  - [x] SubTask 1.3: 创建解析弹窗状态和 UI
  - [x] SubTask 1.4: 集成 MonacoEditor 编辑器组件

- [x] Task 2: 实现对象解析逻辑函数
  - [x] SubTask 2.1: 创建 parseJsonToOutputType 函数，递归解析 JSON 对象
  - [x] SubTask 2.2: 处理基本类型（string, number, boolean, null）
  - [x] SubTask 2.3: 处理嵌套对象递归
  - [x] SubTask 2.4: 处理数组类型

- [x] Task 3: 实现弹窗确认逻辑
  - [x] SubTask 3.1: 获取用户输入的 JSON 字符串
  - [x] SubTask 3.2: 调用解析函数生成 OutputTypeConfig
  - [x] SubTask 3.3: 更新 localModelValue 并关闭弹窗
  - [x] SubTask 3.4: 错误处理和提示

- [x] Task 4: 添加单元测试
  - [x] SubTask 4.1: 编写 parseJsonToOutputType 函数测试