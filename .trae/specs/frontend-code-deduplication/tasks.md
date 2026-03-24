# Tasks

## Phase 1: 代码重复合并

* [ ] Task 1: VariableItem 组件合并

  * [ ] SubTask 1.1: 分析 VariableItemBase.vue 和 VariableItemWithSource.vue 的差异

  * [ ] SubTask 1.2: 提取公共逻辑到 composable 或基础组件

  * [ ] SubTask 1.3: 合并后的组件功能验证

* [ ] Task 2: HTTP-Params 组件公共逻辑提取

  * [ ] SubTask 2.1: 分析 BodyParamsEditor、AuthParamsEditor、HeadersEditor 的共同模式

  * [ ] SubTask 2.2: 创建 ParamsEditorBase 基础组件或 useParamsEditor composable

  * [ ] SubTask 2.3: 重构各组件使用公共基础组件

* [ ] Task 3: Rules 组件公共方法提取

  * [ ] SubTask 3.1: 识别 ConditionRuleEditor 和 SwitchRuleEditor 重复方法

  * [ ] SubTask 3.2: 创建 useRuleEditorCommon composable

  * [ ] SubTask 3.3: 重构两个组件使用公共 composable

## Phase 2: 单元测试适配与验证

* [ ] Task 4: 单元测试检查与修复

  * [ ] SubTask 4.1: 运行 `pnpm run test` 检查当前状态

  * [ ] SubTask 4.2: 修复因重构导致的测试失败

  * [ ] SubTask 4.3: 确保所有测试通过

## Phase 3: 代码质量验证

* [ ] Task 5: 代码质量检查

  * [ ] SubTask 5.1: 运行 `pnpm run lint` 检查代码规范

  * [ ] SubTask 5.2: 运行 `pnpm run typecheck` 检查类型错误

  * [ ] SubTask 5.3: 修复所有 lint 和 typecheck 错误

# Task Dependencies

* Task 1, 2, 3 可并行执行（分析阶段）

* Task 1.2 依赖 1.1，Task 2.2 依赖 2.1，Task 3.2 依赖 3.1

* Task 4 依赖 Task 1、2、3 完成

* Task 5 依赖 Task 4 完成

