# Tasks

## 阶段一：类型和工具函数重构（P0）

- [x] Task 1: 提取 ValueSource 接口到公共类型文件
  - [x] SubTask 1.1: 在 src/types/model/node.ts 中添加 ValueSource 接口定义
  - [x] SubTask 1.2: 更新 QueryParamsEditor.vue 使用公共类型
  - [x] SubTask 1.3: 更新 HeadersEditor.vue 使用公共类型
  - [x] SubTask 1.4: 更新 BodyParamsEditor.vue 使用公共类型
  - [x] SubTask 1.5: 更新 ValueSourceSelector.vue 使用公共类型
  - [x] SubTask 1.6: 更新 ConditionRuleEditor.vue 使用公共类型
  - [x] SubTask 1.7: 更新 SwitchRuleEditor.vue 使用公共类型

- [x] Task 2: 合并 dataTypeHelpers 和 typeUtils 工具函数
  - [x] SubTask 2.1: 删除 dataTypeHelpers.ts 中重复的 TYPE_STYLES 定义
  - [x] SubTask 2.2: 删除 typeUtils.ts 中重复的 TYPE_LABELS 定义
  - [x] SubTask 2.3: 确保 getTypeLabel 函数统一使用 dataTypeHelpers 版本
  - [x] SubTask 2.4: 更新所有导入引用

- [x] Task 3: 提取参数验证函数到公共模块
  - [x] SubTask 3.1: 在 validationUtils.ts 中添加 isDuplicateKey 函数
  - [x] SubTask 3.2: 在 validationUtils.ts 中添加 getKeyError 函数
  - [x] SubTask 3.3: 在 validationUtils.ts 中添加 getParamError 函数
  - [x] SubTask 3.4: 更新 QueryParamsEditor.vue 使用公共函数
  - [x] SubTask 3.5: 更新 HeadersEditor.vue 使用公共函数
  - [x] SubTask 3.6: 更新 BodyParamsEditor.vue 使用公共函数

- [x] Task 4: 提取变量验证函数到公共模块
  - [x] SubTask 4.1: 在 validationUtils.ts 中添加 findDuplicatesInLevel 函数
  - [x] SubTask 4.2: 在 validationUtils.ts 中添加 findAllDuplicates 函数
  - [x] SubTask 4.3: 在 validationUtils.ts 中添加 findEmptyNames 函数
  - [x] SubTask 4.4: 更新 InputVariablesEditor.vue 使用公共函数
  - [x] SubTask 4.5: 更新 OutputVariablesEditor.vue 使用公共函数
  - [x] SubTask 4.6: 更新 OutputPropertiesEditor.vue 使用公共函数
  - [x] SubTask 4.7: 更新 OutputTypeEditor.vue 使用公共函数

## 阶段二：配置项重构（P1）

- [x] Task 5: 提取操作符配置到公共模块
  - [x] SubTask 5.1: 在 nodeConstants.ts 中添加 OPERATOR_OPTIONS 配置
  - [x] SubTask 5.2: 在 nodeConstants.ts 中添加 getFilteredOperatorOptions 函数
  - [x] SubTask 5.3: 更新 ConditionRuleEditor.vue 使用公共配置
  - [x] SubTask 5.4: 更新 SwitchRuleEditor.vue 使用公共配置

## 阶段三：验证和测试

- [x] Task 6: 运行类型检查和测试
  - [x] SubTask 6.1: 运行 pnpm run typecheck 验证类型正确性
  - [x] SubTask 6.2: 运行 pnpm run lint 验证代码规范
  - [x] SubTask 6.3: 运行 pnpm run test 验证功能正确性

# Task Dependencies
- Task 2 依赖 Task 1
- Task 3-6 可并行执行
- Task 7-10 可并行执行
- Task 11 依赖 Task 2
- Task 12 依赖 Task 3-10
- Task 13 依赖 Task 11, Task 12
- Task 14 依赖 Task 11-13
