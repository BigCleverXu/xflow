# Tasks

- [x] Task 1: 扩展连接验证逻辑 - 在 flowUtils.ts 中添加锚点类型验证函数
  - [x] SubTask 1.1: 添加 validateAnchorType 函数，验证 source 和 target 锚点类型兼容性
  - [x] SubTask 1.2: 添加 getAnchorTypeByPosition 函数，判断锚点是 input 还是 output
  - [x] SubTask 1.3: 在 validateEdgeConnection 中集成锚点验证，返回错误而非警告

- [x] Task 2: 修改连接事件处理 - 在 useLogicFlow.ts 中处理非法连接的阻止逻辑
  - [x] SubTask 2.1: 修改 edge:add 事件处理，调用新的验证函数
  - [x] SubTask 2.2: 当验证失败时，使用 lfInstance 删除刚创建的边
  - [x] SubTask 2.3: 显示错误提示并阻止连接创建

- [x] Task 3: 验证开始节点配置 - 确认 StartNodeModel 只输出 output 锚点
  - [x] SubTask 3.1: 检查 StartNodeModel.getDefaultAnchor() 方法
  - [x] SubTask 3.2: 确保只返回 output 类型的锚点

- [x] Task 4: 验证结束节点配置 - 确认 EndNodeModel 只接受 input 锚点
  - [x] SubTask 4.1: 检查 EndNodeModel.getDefaultAnchor() 方法
  - [x] SubTask 4.2: 确保只返回 input 类型的锚点

- [x] Task 5: 运行测试验证功能
  - [x] SubTask 5.1: 运行现有测试确保没有破坏现有功能
  - [x] SubTask 5.2: 手动测试各种连接场景

# Task Dependencies

- Task 2 依赖于 Task 1（需要先有验证函数）
- Task 3 和 Task 4 可以并行进行
- Task 5 在 Task 1-4 完成后执行
