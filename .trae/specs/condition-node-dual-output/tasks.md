# Tasks

- [x] Task 1: 修改条件判断节点的端口配置
  - [x] SubTask 1.1: 在 `ConditionLogicNodeModel` 类中重写 `getDefaultAnchor()` 方法
  - [x] SubTask 1.2: 配置一个输入端口，位于节点左侧中央
  - [x] SubTask 1.3: 配置两个输出端口，分别命名为 "true" 和 "false"
  - [x] SubTask 1.4: 设置输出端口的位置，true 在上，false 在下

- [x] Task 2: 验证端口配置
  - [x] SubTask 2.1: 创建测试用例验证端口数量正确（1 输入 + 2 输出）
  - [x] SubTask 2.2: 验证端口名称正确（true/false）
  - [x] SubTask 2.3: 验证端口位置计算正确

# Task Dependencies

- [Task 2] depends on [Task 1]
