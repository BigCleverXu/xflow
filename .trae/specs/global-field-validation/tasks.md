# Tasks

## 阶段一：创建通用验证工具函数
- [x] Task 1: 创建属性名称验证工具函数
  - [x] SubTask 1.1: 在 `src/utils/` 目录下创建或更新验证工具文件
  - [x] SubTask 1.2: 实现 `validatePropertyName` 函数，返回验证结果和错误信息
  - [ ] SubTask 1.3: 编写单元测试验证函数正确性

## 阶段二：更新编辑器组件
- [x] Task 2: 更新 HeadersEditor.vue - 添加请求头键名格式验证
  - [x] SubTask 2.1: 导入验证工具函数
  - [x] SubTask 2.2: 添加 `isInvalidKey` 验证函数
  - [x] SubTask 2.3: 更新模板显示格式错误提示
  - [x] SubTask 2.4: 确保格式验证与重复验证共存

- [x] Task 3: 更新 BodyParamsEditor.vue - 添加请求体参数名格式验证
  - [x] SubTask 3.1: 导入验证工具函数
  - [x] SubTask 3.2: 添加 `isInvalidKey` 验证函数
  - [x] SubTask 3.3: 更新模板显示格式错误提示
  - [x] SubTask 3.4: 确保格式验证与重复验证共存

- [x] Task 4: 更新 AuthParamsEditor.vue - 添加鉴权参数名格式验证
  - [x] SubTask 4.1: 导入验证工具函数
  - [x] SubTask 4.2: 添加 `isInvalidKey` 验证函数
  - [x] SubTask 4.3: 更新模板显示格式错误提示
  - [x] SubTask 4.4: 确保格式验证与重复验证共存

- [x] Task 5: 更新 OutputVariableItem.vue - 添加输出变量名格式验证
  - [x] SubTask 5.1: 导入验证工具函数
  - [x] SubTask 5.2: 添加 `isInvalidName` 验证函数
  - [x] SubTask 5.3: 更新模板显示格式错误提示
  - [x] SubTask 5.4: 确保格式验证与重复验证共存

- [x] Task 6: 更新 InputVariableItem.vue - 添加输入变量名格式验证
  - [x] SubTask 6.1: 导入验证工具函数
  - [x] SubTask 6.2: 添加 `isInvalidName` 验证函数
  - [x] SubTask 6.3: 更新模板显示格式错误提示
  - [x] SubTask 6.4: 确保格式验证与重复验证共存

## 阶段三：验证与测试
- [x] Task 7: 运行 lint 检查确保代码符合规范
- [x] Task 8: 运行测试确保所有测试通过
- [x] Task 9: 手动测试各编辑器组件的验证功能

# Task Dependencies
- Task 2, 3, 4, 5, 6 依赖于 Task 1
- Task 7, 8, 9 依赖于 Task 2-6 全部完成
- Task 2, 3, 4, 5, 6 可并行执行
