# Tasks
- [x] Task 1: 分析HTTP请求节点日志inputData需求：理解headers和bodyParams的数据结构，确定需要记录的节点属性信息
- [x] Task 2: 创建 getHeadersInputData 函数：从executionStore获取请求头参数引用的节点属性信息
- [x] Task 3: 创建 getBodyParamsInputData 函数：从executionStore获取请求体参数引用的节点属性信息
- [x] Task 4: 修改 executeHttpRequestNode 函数：合并URL、请求头、请求体参数三种来源的inputData
- [x] Task 5: 验证修改效果：运行测试或手动测试确认日志格式正确

# Task Dependencies
- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 1]
- [Task 4] depends on [Task 2, Task 3]
- [Task 5] depends on [Task 4]
