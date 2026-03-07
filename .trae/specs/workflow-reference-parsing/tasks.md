# Tasks

- [x] Task 1: 在 WorkflowService 中添加引用参数解析方法
  - [x] SubTask 1.1: 添加 parseReferenceParams 私有方法，支持解析 $variable.path 格式
  - [x] SubTask 1.2: 添加 parseDoubleBraceParams 私有方法，支持解析 {{variable}} 格式
  - [x] SubTask 1.3: 添加 resolveReferenceValue 私有方法，实现从上下文获取引用值

- [x] Task 2: 修改 execute 方法集成引用参数解析
  - [x] SubTask 2.1: 在节点执行前调用引用参数解析方法
  - [x] SubTask 2.2: 构建包含输入变量和节点输出的上下文对象

- [x] Task 3: 添加单元测试
  - [x] SubTask 3.1: 测试 $variable.path 格式解析
  - [x] SubTask 3.2: 测试 {{variable}} 格式解析
  - [x] SubTask 3.3: 测试引用无法解析的场景

# Task Dependencies
- Task 2 依赖 Task 1（需要先实现解析方法）
- Task 3 依赖 Task 1 和 Task 2
