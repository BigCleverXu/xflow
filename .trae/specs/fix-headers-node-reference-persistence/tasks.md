# Tasks

- [x] Task 1: 修复 parseHeaders 函数的节点属性引用解析逻辑

  - [x] SubTask 1.1: 添加正则表达式匹配节点属性引用格式 `{{nodeId.fieldPath}}`
  - [x] SubTask 1.2: 解析节点 ID 和字段路径
  - [x] SubTask 1.3: 正确设置 valueType 为 'node' 或 'fixed'
  - [x] SubTask 1.4: 处理边界情况（纯节点引用、混合格式、无效格式）

- [x] Task 2: 编写单元测试

  - [x] SubTask 2.1: 测试纯节点属性引用解析
  - [x] SubTask 2.2: 测试固定值解析
  - [x] SubTask 2.3: 测试混合格式解析
  - [x] SubTask 2.4: 测试边界情况（空值、无效 JSON 等）

- [x] Task 3: 集成测试和验证
  - [x] SubTask 3.1: 手动测试配置保存和加载
  - [x] SubTask 3.2: 验证配置抽屉重新打开时数据正确恢复
  - [x] SubTask 3.3: 运行所有单元测试确保无回归

# Task Dependencies

- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 2]
