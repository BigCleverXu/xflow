# Tasks - 整合 NodeRefEditor 到 ValueSourceSelector

- [x] Task 1: 添加 useNodeInput prop
  - [x] SubTask 1.1: 在 Props 接口中添加 useNodeInput 属性（默认 false）
  - [x] SubTask 1.2: 添加相应注释说明

- [x] Task 2: 实现条件渲染逻辑
  - [x] SubTask 2.1: 在固定值输入区域添加 v-if/v-else 条件
  - [x] SubTask 2.2: 当 useNodeInput 为 true 时渲染 NodeRefEditor
  - [x] SubTask 2.3: 当 useNodeInput 为 false 时保持原有 Input

- [x] Task 3: 实现 NodeRefEditor 集成
  - [x] SubTask 3.1: 导入 NodeRefEditor 组件
  - [x] SubTask 3.2: 实现 NodeRefEditor 与 modelValue.fixedValue 的 v-model 绑定
  - [x] SubTask 3.3: 传递 upstreamNodes 和相关 props

- [x] Task 4: 保持原有逻辑完整
  - [x] SubTask 4.1: 确保变量引用预览功能（Popover）可用
  - [x] SubTask 4.2: 确保节点选择器功能可用
  - [x] SubTask 4.3: 确保值类型切换功能可用

- [x] Task 5: 验证和测试
  - [x] SubTask 5.1: 运行 lint 检查
  - [x] SubTask 5.2: 运行 typecheck 检查
  - [x] SubTask 5.3: 功能测试验证

# Task Dependencies
- Task 2 依赖 Task 1
- Task 3 依赖 Task 1, Task 2
- Task 4 依赖 Task 3
- Task 5 依赖 Task 4
