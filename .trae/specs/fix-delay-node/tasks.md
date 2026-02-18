# Tasks

- [x] Task 1: 修复延迟节点执行器的时间单位转换
  - [x] SubTask 1.1: 在 executeDelayNode 函数中读取 units 属性
  - [x] SubTask 1.2: 根据 units 值计算实际延迟毫秒数（milliseconds/seconds/minutes）
  - [x] SubTask 1.3: 更新日志输出，显示正确的延迟时间和单位

- [x] Task 2: 修复延迟节点的执行超时逻辑
  - [x] SubTask 2.1: 在 useFlowExecutor 中检测节点类型是否为 delay-logic
  - [x] SubTask 2.2: 对于延迟节点，计算动态超时时间 = 延迟毫秒数 + 缓冲时间(5000ms)
  - [x] SubTask 2.3: 确保超时时间有合理的下限（至少 10000ms）

# Task Dependencies

- Task 2 依赖 Task 1（需要知道计算后的延迟毫秒数）
