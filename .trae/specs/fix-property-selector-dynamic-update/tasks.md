<!--
 * @Author: xyj
 * @Date: 2026-03-03 14:55:15
 * @LastEditors: xyj
 * @LastEditTime: 2026-03-03 15:00:44
 * @Description: 文件说明
-->

# Tasks

- [x] Task 1: 修改 useUpstreamNodes composable 增加图数据监听
  - [x] SubTask 1.1: 在 useUpstreamNodes.ts 中导入 useFlowStore
  - [x] SubTask 1.2: 在 watch 依赖数组中添加 flowStore.graphData 监听
  - [x] SubTask 1.3: 验证监听逻辑正确触发

- [x] Task 2: 添加单元测试
  - [x] SubTask 2.1: 创建 useUpstreamNodes 动态更新测试用例
  - [x] SubTask 2.2: 测试节点连接场景下上游节点列表更新
  - [x] SubTask 2.3: 测试节点断开连接场景下上游节点列表清空

- [x] Task 3: 集成测试验证
  - [x] SubTask 3.1: 测试 ValueSourceSelector 组件动态更新
  - [x] SubTask 3.2: 测试 OutputVariableItem 组件动态更新
  - [x] SubTask 3.3: 测试 ConditionRuleEditor 组件动态更新
  - [x] SubTask 3.4: 测试 SwitchRuleEditor 组件动态更新

- [x] Task 4: 运行测试和代码检查
  - [x] SubTask 4.1: 运行 `pnpm run lint` 检查代码规范
  - [x] SubTask 4.2: 运行 `pnpm run test` 执行所有测试
  - [x] SubTask 4.3: 手动测试节点连接/断开场景

# Task Dependencies

- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 1]
- [Task 4] depends on [Task 1, Task 2, Task 3]
