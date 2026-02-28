# Tasks
- [x] Task 1: 删除类型定义中的正则匹配枚举值
  - [x] SubTask 1.1: 在 `src/types/model/node.ts` 中删除 `SwitchOperator.REGEX = 'regex'`
- [x] Task 2: 删除执行器中的正则匹配实现
  - [x] SubTask 2.1: 在 `src/nodes/executors/index.ts` 的 `compareWithOperator` 函数中删除 `SwitchOperator.REGEX` case
- [x] Task 3: 删除UI组件中的正则匹配选项
  - [x] SubTask 3.1: 在 `src/components/SwitchRuleEditor.vue` 的 `operatorOptions` 数组中删除正则匹配选项
- [x] Task 4: 删除文档中的正则匹配说明
  - [x] SubTask 4.1: 在 `src/config/nodeUsageGuides.ts` 的开关节点说明中删除"正则匹配"文字
- [x] Task 5: 删除测试文件中的正则匹配测试
  - [x] SubTask 5.1: 在 `src/nodes/test/SwitchNode.test.ts` 中删除 `SwitchOperator.REGEX` 相关的测试断言
  - [x] SubTask 5.2: 删除 REGEX 运算符的测试用例

# Task Dependencies
- Task 1 需要先完成，因为其他文件依赖该类型定义
- Task 2, 3, 4, 5 可以并行执行
