# Tasks
- [x] Task 1: 添加类型定义中的新运算符枚举值
  - [x] SubTask 1.1: 在 `src/types/model/node.ts` 的 `ConditionOperator` 枚举中添加 `CONTAINS = '包含'` 和 `NOT_CONTAINS = '不包含'`
- [x] Task 2: 添加执行器中的比较逻辑
  - [x] SubTask 2.1: 在 `src/nodes/executors/index.ts` 的 `compareValues` 函数中添加 `ConditionOperator.CONTAINS` 和 `ConditionOperator.NOT_CONTAINS` 的 case 分支
- [x] Task 3: 添加UI组件中的运算符选项
  - [x] SubTask 3.1: 在 `src/components/ConditionRuleEditor.vue` 的 `operatorOptions` 数组中添加"包含"和"不包含"选项
- [x] Task 4: 添加测试用例
  - [x] SubTask 4.1: 在 `src/nodes/test/ConditionExecutor.test.ts` 中添加 CONTAINS 运算符测试
  - [x] SubTask 4.2: 在 `src/nodes/test/ConditionExecutor.test.ts` 中添加 NOT_CONTAINS 运算符测试
  - [x] SubTask 4.3: 添加字符串和数组类型的边界测试用例

# Task Dependencies
- Task 1 需要先完成，因为其他文件依赖该类型定义
- Task 2, 3, 4 可以并行执行
