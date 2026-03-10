# Tasks

- [x] Task 1: 添加鉴权参数类型定义
  - [x] SubTask 1.1: 在后端 HTTP 节点执行器中添加 `AuthParam` 接口定义

- [x] Task 2: 实现Header位置鉴权参数解析
  - [x] SubTask 2.1: 在参数解构中添加 `authParams`
  - [x] SubTask 2.2: 实现 Header 位置鉴权参数的解析逻辑，将参数添加到 `resolvedHeaders`
  - [x] SubTask 2.3: 支持固定值 (`valueType: 'fixed'`) 的处理
  - [x] SubTask 2.4: 支持动态值 (`valueType: 'node'`) 的处理，从 `outputCache` 获取节点输出

- [x] Task 3: 实现Query位置鉴权参数解析
  - [x] SubTask 3.1: 创建 `authQueryParams` 对象存储 Query 位置参数
  - [x] SubTask 3.2: 实现 Query 位置鉴权参数的解析逻辑
  - [x] SubTask 3.3: 将 Query 参数附加到 URL 查询字符串

- [x] Task 4: 实现变量引用解析支持
  - [x] SubTask 4.1: 在固定值中支持 `{{nodeId.fieldPath}}` 变量引用语法
  - [x] SubTask 4.2: 复用现有的 `resolveVariableReferences` 函数

- [x] Task 5: 开发单元测试用例
  - [x] SubTask 5.1: 测试 Header 位置固定值鉴权参数
  - [x] SubTask 5.2: 测试 Header 位置动态值鉴权参数
  - [x] SubTask 5.3: 测试 Query 位置固定值鉴权参数
  - [x] SubTask 5.4: 测试 Query 位置动态值鉴权参数
  - [x] SubTask 5.5: 测试混合位置（Header + Query）鉴权参数
  - [x] SubTask 5.6: 测试固定值中的变量引用解析
  - [x] SubTask 5.7: 测试空数组或 undefined 的边界条件
  - [x] SubTask 5.8: 测试动态值来源节点不存在的异常场景
  - [x] SubTask 5.9: 测试动态值属性路径无效的异常场景

- [x] Task 6: 验证测试覆盖率
  - [x] SubTask 6.1: 运行单元测试确保全部通过
  - [x] SubTask 6.2: 检查代码覆盖率达到100%

# Task Dependencies

- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 1]
- [Task 4] depends on [Task 2]
- [Task 5] depends on [Task 2, Task 3, Task 4]
- [Task 6] depends on [Task 5]
