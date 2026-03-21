# Tasks

## Task 1: 修改 createClearedFlowData 函数重置变量定义
- [x] SubTask 1.1: 在 flowUtils.ts 中修改 createClearedFlowData 函数，添加对 start-node 和 end-node 节点属性的重置逻辑
- [x] SubTask 1.2: 将 start-node 的 inputVariables 重置为空数组
- [x] SubTask 1.3: 将 end-node 的 outputVariables 重置为空数组（如果存在）
- [x] SubTask 1.4: 将 start/end 节点的 data 属性重置为空字符串

## Task 2: 添加单元测试验证清空功能
- [x] SubTask 2.1: 在 flowUtils.test.ts 中添加测试用例：清空后变量定义被正确移除
- [x] SubTask 2.2: 添加测试用例：连续多次执行清空操作的稳定性
- [x] SubTask 2.3: 添加测试用例：清空后新建节点时变量定义功能的正常恢复
- [x] SubTask 2.4: 运行测试确保所有用例通过

## Task 3: 验证现有功能兼容性
- [x] SubTask 3.1: 运行 lint 检查
- [x] SubTask 3.2: 运行 typecheck 检查
- [x] SubTask 3.3: 确认其他引用 flowUtils 的功能模块正常工作

# Task Dependencies
- Task 2 依赖于 Task 1 完成
- Task 3 依赖于 Task 1 和 Task 2 完成
