# Tasks

- [x] Task 1: 修改 BodyParamsEditor.vue 导入 JsonEditorWithRef 组件
  - [x] SubTask 1.1: 在脚本中添加 JsonEditorWithRef 组件导入
  - [x] SubTask 1.2: 添加 DataType 类型导入（用于 allowedDataTypes）

- [x] Task 2: 实现 JSON 编辑器内容与 bodyParams 的双向转换
  - [x] SubTask 2.1: 创建 bodyParams 转换为 JSON 字符串的计算属性
  - [x] SubTask 2.2: 创建 JSON 字符串变化时更新 bodyParams 的方法
  - [x] SubTask 2.3: 处理 JSON 解析错误

- [x] Task 3: 在模板中添加 JSON 编辑器条件渲染
  - [x] SubTask 3.1: 当 selectedContentType === 'json' 时显示 JsonEditorWithRef
  - [x] SubTask 3.2: 正确传递 lf、nodeId、modelValue 等参数
  - [x] SubTask 3.3: 保持原有表格编辑器用于其他内容类型

- [x] Task 4: 验证功能完整性
  - [x] SubTask 4.1: 运行类型检查
  - [x] SubTask 4.2: 运行代码规范检查

# Task Dependencies
- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 2]
- [Task 4] depends on [Task 3]
