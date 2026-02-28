# Tasks
- [x] Task 1: 创建条件规则格式化工具函数
  - [x] SubTask 1.1: 创建 `formatConditionRuleToChinese` 函数，将单条条件规则转换为中文描述
  - [x] SubTask 1.2: 创建 `formatSwitchRuleToChinese` 函数，将开关规则转换为中文描述
  - [x] SubTask 1.3: 创建 `formatConditionGroupToChinese` 函数，将条件组转换为中文描述
  - [x] SubTask 1.4: 创建运算符中文映射函数 `getOperatorChineseLabel`

- [x] Task 2: 增强条件判断节点日志记录
  - [x] SubTask 2.1: 在 `executeConditionNode` 中添加中文条件规则描述生成
  - [x] SubTask 2.2: 将中文条件规则描述添加到日志 details 中
  - [x] SubTask 2.3: 确保日志格式清晰，与其他信息区分

- [x] Task 3: 增强开关节点日志记录
  - [x] SubTask 3.1: 在 `executeSwitchNode` 中添加中文条件规则描述生成
  - [x] SubTask 3.2: 将中文条件规则描述添加到日志 details 中
  - [x] SubTask 3.3: 确保日志格式清晰，与其他信息区分

- [x] Task 4: 验证和测试
  - [x] SubTask 4.1: 运行现有测试确保功能正常
  - [x] SubTask 4.2: 手动验证日志输出格式

# Task Dependencies
- Task 1 是基础任务，Task 2 和 Task 3 依赖 Task 1
- Task 2 和 Task 3 相互独立，可并行执行
- Task 4 依赖 Task 1, 2, 3 完成
