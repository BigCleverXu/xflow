# Tasks
- [x] Task 1: 修复 executeConditionNode 方法：正确读取 conditionRules 属性并传递必要参数
  - [x] SubTask 1.1: 修改 executeConditionNode 读取 properties.conditionRules 而非 properties.rules
  - [x] SubTask 1.2: 添加 outputCache 参数以便获取引用节点数据
  - [x] SubTask 1.3: 传递 context 和 outputCache 到 evaluateRule

- [x] Task 2: 修复 evaluateRule 方法：支持 conditionRules 的属性结构
  - [x] SubTask 2.1: 修改 evaluateRule 支持 sourceFieldPath 替代 field
  - [x] SubTask 2.2: 修改 evaluateRule 支持 fixedValue 替代 value
  - [x] SubTask 2.3: 添加 targetType 判断，支持 fixed 和 reference 两种类型
  - [x] SubTask 2.4: 添加 sourceNodeId 支持，从 outputCache 获取引用节点数据

- [x] Task 3: 更新 executeNodeByType 调用：传递 outputCache 给条件节点
  - [x] SubTask 3.1: 修改 executeNodeByType 的 executeConditionNode 调用，添加 outputCache 参数

# Task Dependencies
- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 2]
