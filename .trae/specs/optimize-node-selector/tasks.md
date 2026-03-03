# Tasks

- [x] Task 1: 优化 buildCascaderOptions 函数，隐藏"整个节点输出"选项
  - [x] SubTask 1.1: 修改 `buildPropertyOptions` 函数，移除"整个节点输出"选项
  - [x] SubTask 1.2: 确保用户可以直接选择节点获取完整输出
  - [x] SubTask 1.3: 保持嵌套对象的"(对象本身)"选项不变

- [x] Task 2: 过滤逻辑节点输出
  - [x] SubTask 2.1: 在 `useUpstreamNodes.ts` 中定义逻辑节点类型列表
  - [x] SubTask 2.2: 在 `getAllUpstreamNodes` 函数中过滤逻辑节点
  - [x] SubTask 2.3: 确保过滤逻辑不影响其他功能

- [x] Task 3: 更新单元测试
  - [x] SubTask 3.1: 更新 `useUpstreamNodes.test.ts` 中的 `buildCascaderOptions` 测试
  - [x] SubTask 3.2: 添加逻辑节点过滤的测试用例
  - [x] SubTask 3.3: 更新 `UpstreamNodeSelector.test.ts` 相关测试

- [x] Task 4: 运行测试验证
  - [x] SubTask 4.1: 运行 `pnpm run lint` 检查代码规范
  - [x] SubTask 4.2: 运行 `pnpm run test` 执行所有单元测试
  - [x] SubTask 4.3: 确保所有测试用例通过

# Task Dependencies
- [Task 3] depends on [Task 1, Task 2]
- [Task 4] depends on [Task 1, Task 2, Task 3]
