# Tasks

- [x] Task 1: 重构上游节点获取函数
  - [x] SubTask 1.1: 在 `InputFieldSelector.vue` 中创建 `getAllUpstreamNodes` 函数
  - [x] SubTask 1.2: 实现递归遍历逻辑，使用 Set 防止循环引用
  - [x] SubTask 1.3: 按节点距离排序返回结果
  - [x] SubTask 1.4: 替换原有 `getUpstreamNodes` 函数调用

- [x] Task 2: 更新 InputNodeVariableItem 组件
  - [x] SubTask 2.1: 验证级联选择器正确展示所有上游节点
  - [x] SubTask 2.2: 确保字段选择逻辑正确关联到对应节点

- [x] Task 3: 测试和验证
  - [x] SubTask 3.1: 测试单链路节点场景
  - [x] SubTask 3.2: 测试多分支上游节点场景
  - [x] SubTask 3.3: 测试循环引用场景（确保无无限循环）
  - [x] SubTask 3.4: 验证字段选择数据正确保存和加载

# Task Dependencies

- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 1, Task 2]
