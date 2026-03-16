# Tasks

- [x] Task 1: 修复 useUpstreamNodes.test.ts 测试
  - [x] SubTask 1.1: 修复"应该为对象类型属性添加'(对象本身)'选项"测试 - 移除对"(对象本身)"选项的期望
  - [x] SubTask 1.2: 修复"应该支持多级嵌套对象"测试 - 更新 children 长度期望
  - [x] SubTask 1.3: 修复"应该处理混合类型的属性列表"测试 - 更新 children 长度期望
  - [x] SubTask 1.4: 修复"应该为每个上游节点构建正确的选项"测试 - 更新 children 长度期望

- [x] Task 2: 修复 useUpstreamNodes.dynamic.test.ts 测试
  - [x] SubTask 2.1: 修复"应该正确构建级联选择器选项"测试 - 更新 children 长度期望

- [x] Task 3: 修复 ValueSourceSelector.test.ts 测试
  - [x] SubTask 3.1: 移除对不存在方法 `cascaderOptions` 的测试
  - [x] SubTask 3.2: 移除对不存在方法 `selectOption` 的测试
  - [x] SubTask 3.3: 移除对不存在方法 `handleOptionClick` 的测试
  - [x] SubTask 3.4: 移除对不存在方法 `goBack` 的测试
  - [x] SubTask 3.5: 移除对不存在方法 `handlePopoverOpen` 的测试
  - [x] SubTask 3.6: 重写对象类型属性选择测试，使用用户交互方式

- [x] Task 4: 修复 UpstreamNodeSelector.test.ts 测试
  - [x] SubTask 4.1: 更新 mock 数据结构，使 value 字段为完整路径而非属性名
  - [x] SubTask 4.2: 修复"选择嵌套子属性时正确计算完整路径"测试

- [x] Task 5: 验证所有测试通过
  - [x] SubTask 5.1: 运行前端单元测试确认全部通过

# Task Dependencies
- Task 5 依赖于 Task 1, 2, 3, 4 完成
