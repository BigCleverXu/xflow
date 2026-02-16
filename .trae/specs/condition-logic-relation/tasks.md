# Tasks

- [x] Task 1: 定义逻辑关系类型和数据结构
  - [x] SubTask 1.1: 在 `src/types/model/node.ts` 中添加 `LogicRelation` 枚举
  - [x] SubTask 1.2: 更新 `ConditionRule` 接口，添加可选的 `logicRelation` 字段
  - [x] SubTask 1.3: 更新 `src/nodes/logic/index.ts` 中的默认属性

- [x] Task 2: 实现逻辑关系可视化配置界面
  - [x] SubTask 2.1: 在 `ConditionRuleEditor.vue` 中添加逻辑关系选择器组件
  - [x] SubTask 2.2: 实现逻辑关系的可视化展示（绿色"且"、蓝色"或"标签）
  - [x] SubTask 2.3: 实现规则排序调整时逻辑关系的自动处理
  - [x] SubTask 2.4: 添加用户引导和提示信息

- [x] Task 3: 更新后端条件计算逻辑
  - [x] SubTask 3.1: 修改 `src/nodes/executors/index.ts` 中的条件评估函数
  - [x] SubTask 3.2: 实现 AND/OR 组合条件的左结合计算逻辑
  - [x] SubTask 3.3: 添加条件计算结果的详细日志

- [x] Task 4: 编写单元测试
  - [x] SubTask 4.1: 编写单个条件规则验证测试
  - [x] SubTask 4.2: 编写多个条件规则"且"关系验证测试
  - [x] SubTask 4.3: 编写多个条件规则"或"关系验证测试
  - [x] SubTask 4.4: 编写混合使用"且"和"或"关系的复杂条件测试
  - [x] SubTask 4.5: 编写边界条件和异常情况处理测试

- [x] Task 5: 验证测试覆盖率
  - [x] SubTask 5.1: 运行测试并检查覆盖率报告
  - [x] SubTask 5.2: 确保核心业务逻辑测试覆盖率不低于 80%

# Task Dependencies
- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 1]
- [Task 4] depends on [Task 3]
- [Task 5] depends on [Task 4]
