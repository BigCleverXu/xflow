# Tasks

- [x] Task 1: 分析并优化 SwitchNodeModel 的锚点计算逻辑
  - [x] SubTask 1.1: 分析当前 getDefaultAnchor 方法中锚点位置计算与节点高度的关系
  - [x] SubTask 1.2: 确认锚点 Y 坐标计算是否依赖动态高度导致循环依赖
  - [x] SubTask 1.3: 设计锚点位置计算的解耦方案

- [x] Task 2: 实现锚点优先渲染机制
  - [x] SubTask 2.1: 在 SwitchNodeModel 中添加锚点就绪状态标记
  - [x] SubTask 2.2: 创建锚点位置计算完成的事件通知机制
  - [x] SubTask 2.3: 修改连接线更新逻辑，等待锚点就绪信号

- [x] Task 3: 优化节点高度变化时的位置稳定性
  - [x] SubTask 3.1: 在 SwitchNodeModel 中实现高度变化时的位置补偿逻辑
  - [x] SubTask 3.2: 修改 onHeightChange 方法，在高度变化时调整节点 Y 坐标
  - [x] SubTask 3.3: 确保锚点位置计算在高度变化后正确更新

- [x] Task 4: 优化连接线更新时序
  - [x] SubTask 4.1: 修改 updateConnectedEdges 方法，使用 requestAnimationFrame 确保在下一帧执行
  - [x] SubTask 4.2: 增加连接线更新的防抖处理，避免频繁重绘
  - [x] SubTask 4.3: 确保连接线更新在锚点位置完全确定后执行

- [x] Task 5: 修改 useNodeConfig 中的保存逻辑
  - [x] SubTask 5.1: 优化 handleSwitchNodeAnchorChanges 函数的执行时序
  - [x] SubTask 5.2: 增加锚点渲染完成的等待机制
  - [x] SubTask 5.3: 确保连接线更新在锚点就绪后执行

- [x] Task 6: 测试验证修复效果
  - [x] SubTask 6.1: 测试添加条件规则后连接线位置是否正确
  - [x] SubTask 6.2: 测试删除条件规则后连接线位置是否正确
  - [x] SubTask 6.3: 测试批量修改条件规则时节点位置是否稳定
  - [x] SubTask 6.4: 测试连接线与锚点对接是否无视觉偏移
  - [x] SubTask 6.5: 运行 lint 检查确保代码符合规范

# Task Dependencies
- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 1]
- [Task 4] depends on [Task 2]
- [Task 5] depends on [Task 2, Task 4]
- [Task 6] depends on [Task 3, Task 4, Task 5]
