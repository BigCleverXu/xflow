# Tasks

- [x] Task 1: 分析并获取上游节点名称
  - [x] SubTask 1.1: 在 `outputCache` 中存储节点名称信息或创建节点ID到名称的映射
  - [x] SubTask 1.2: 实现根据 `sourceNodeId` 获取上游节点名称的方法

- [x] Task 2: 重构 inputData 构建逻辑
  - [x] SubTask 2.1: 修改 `executeEndNode` 中的 `logInputData` 构建逻辑
  - [x] SubTask 2.2: 根据 `outputVariables` 遍历并构建精确的 `inputData`
  - [x] SubTask 2.3: 使用格式 `{上游节点名称}.{变量名}` 作为键名

- [x] Task 3: 更新单元测试
  - [x] SubTask 3.1: 添加引用上游节点字段的测试用例
  - [x] SubTask 3.2: 添加多节点引用的测试用例
  - [x] SubTask 3.3: 更新现有测试以适配新格式
  - [x] SubTask 3.4: 运行所有测试确保通过

# Task Dependencies
- Task 2 依赖 Task 1
- Task 3 依赖 Task 1、Task 2
