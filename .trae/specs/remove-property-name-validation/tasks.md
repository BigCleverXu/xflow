# Tasks

- [x] Task 1: 修改验证工具函数
  - [x] SubTask 1.1: 修改 `src/utils/validationUtils.ts` 中的 `validatePropertyName` 函数，允许空值通过验证
  - [x] SubTask 1.2: 更新 `isInvalidPropertyName` 函数，空值返回 false
  - [x] SubTask 1.3: 更新 `getPropertyNameError` 函数，空值返回 undefined

- [x] Task 2: 移除 NodeConfig.vue 中的空值检查
  - [x] SubTask 2.1: 移除 `hasEmptyHttpParamKeys` 计算属性中的空值检查逻辑
  - [x] SubTask 2.2: 移除 `hasEmptyBodyParamsKey` 计算属性
  - [x] SubTask 2.3: 移除 `hasEmptyInputVariableKeys` 计算属性
  - [x] SubTask 2.4: 移除 `hasEmptyOutputVariableKeys` 计算属性
  - [x] SubTask 2.5: 移除 `hasEmptyKeys` 计算属性

- [x] Task 3: 移除 BodyParamsEditor.vue 中的必填校验
  - [x] SubTask 3.1: 移除 `validate` 方法中对空键名的检查
  - [x] SubTask 3.2: 移除错误提示 "参数名不能为空"

- [x] Task 4: 移除 AuthParamsEditor.vue 中的必填校验
  - [x] SubTask 4.1: 移除 `validate` 方法中对空键名的检查
  - [x] SubTask 4.2: 移除错误提示 "参数名不能为空"

- [x] Task 5: 移除 HeadersEditor.vue 中的必填校验（如果有）
  - [x] SubTask 5.1: 检查并移除任何header键名的必填校验逻辑

- [x] Task 6: 更新 InputVariableItem.vue 组件
  - [x] SubTask 6.1: 确保变量名称为空时不显示必填错误提示
  - [x] SubTask 6.2: 保留重复名称检查和格式验证

- [x] Task 7: 更新 OutputPropertyItem.vue 组件
  - [x] SubTask 7.1: 确保属性名称为空时不显示必填错误提示
  - [x] SubTask 7.2: 保留重复名称检查和格式验证

- [x] Task 8: 验证系统完整性
  - [x] SubTask 8.1: 运行 `pnpm run lint` 检查代码规范
  - [x] SubTask 8.2: 运行 `pnpm run build` 验证构建成功
  - [x] SubTask 8.3: 手动测试各节点的属性名称可以为空提交

# Task Dependencies
- Task 2 依赖 Task 1
- Task 3 依赖 Task 1
- Task 4 依赖 Task 1
- Task 5 依赖 Task 1
- Task 6 依赖 Task 1
- Task 7 依赖 Task 1
- Task 8 依赖 Task 2, Task 3, Task 4, Task 5, Task 6, Task 7
