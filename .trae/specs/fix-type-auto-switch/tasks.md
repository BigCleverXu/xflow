# Tasks

- [x] Task 1: 修改 `shouldConvertType` 函数以支持 OBJECT 和 ARRAY 类型转换
  - [x] SubTask 1.1: 移除阻止 OBJECT 和 ARRAY 类型转换的条件判断
  - [x] SubTask 1.2: 更新函数逻辑以支持所有类型之间的转换（除 ANY、NULL、UNDEFINED 外）
  - [x] SubTask 1.3: 确保类型相同时返回 false

- [x] Task 2: 更新 `typeConversion.test.ts` 测试用例
  - [x] SubTask 2.1: 修改现有测试用例以反映新的行为（OBJECT 和 ARRAY 类型现在应该返回 true）
  - [x] SubTask 2.2: 添加新的测试用例验证从基本类型转换到 OBJECT/ARRAY
  - [x] SubTask 2.3: 添加新的测试用例验证从 OBJECT/ARRAY 转换到基本类型
  - [x] SubTask 2.4: 添加新的测试用例验证 OBJECT 与 ARRAY 之间的转换

- [x] Task 3: 更新 `OutputVariableItem.test.ts` 测试用例
  - [x] SubTask 3.1: 修改 "选择 object 类型属性时，类型保持不变" 测试用例，改为验证类型自动切换
  - [x] SubTask 3.2: 添加 ARRAY 类型自动切换的测试用例

- [x] Task 4: 运行测试验证修复
  - [x] SubTask 4.1: 运行 `pnpm run test` 确保所有测试通过
  - [x] SubTask 4.2: 运行 `pnpm run lint` 确保代码风格正确

# Task Dependencies
- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 1]
- [Task 4] depends on [Task 2, Task 3]
