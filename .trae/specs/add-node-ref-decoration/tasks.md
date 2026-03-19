# Tasks

- [x] Task 1: 创建 nodeRefDecoration.ts 装饰器工具模块
  - [x] SubTask 1.1: 定义装饰器类型和接口
  - [x] SubTask 1.2: 实现节点ID到中文名称的映射函数
  - [x] SubTask 1.3: 实现正则匹配节点引用的函数
  - [x] SubTask 1.4: 实现装饰器创建和更新函数

- [x] Task 2: 在 JsonEditorWithRef.vue 中集成装饰器功能
  - [x] SubTask 2.1: 导入装饰器工具模块
  - [x] SubTask 2.2: 添加装饰器状态管理
  - [x] SubTask 2.3: 在编辑器 ready 时初始化装饰器
  - [x] SubTask 2.4: 监听内容变化并更新装饰器
  - [x] SubTask 2.5: 监听上游节点变化并更新装饰器

- [x] Task 3: 验证装饰器功能
  - [x] SubTask 3.1: 验证节点引用被正确装饰
  - [x] SubTask 3.2: 验证复制操作返回原始文本
  - [x] SubTask 3.3: 验证多节点引用场景

# Task Dependencies
- Task 2 依赖 Task 1
- Task 3 依赖 Task 2
