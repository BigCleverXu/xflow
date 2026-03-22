# Tasks

## Task 1: 更新 AuthParamsEditor.vue

- [x] SubTask 1.1: 检查并更新第313行调用 - 已更新 `enable-template` + `use-node-input` → `mode="rich"`
- [x] SubTask 1.2: 检查并更新第376行调用 - 已更新 `enable-template` → `mode="simple"`
- [x] SubTask 1.3: 检查并更新第470行调用 - 已更新 `enable-template` → `mode="simple"`
- [x] SubTask 1.4: 检查并更新第533行调用 - 已更新 `enable-template` → `mode="simple"`

## Task 2: 更新 HeadersEditor.vue

- [x] SubTask 2.1: 检查并更新第544行调用（无需更新，使用默认模式 `mode="node"`）
- [x] SubTask 2.2: 检查并更新第604行调用（无需更新，使用默认模式 `mode="node"`）

## Task 3: 更新 BodyParamsEditor.vue

- [x] SubTask 3.1: 检查并更新第384行调用（无需更新，使用默认模式 `mode="node"`）
- [x] SubTask 3.2: 检查并更新第448行调用（无需更新，使用默认模式 `mode="node"`）

## Task 4: 更新 QueryParamsEditor.vue

- [x] SubTask 4.1: 检查并更新第111行调用（无需更新，使用默认模式 `mode="node"`）
- [x] SubTask 4.2: 检查并更新第167行调用（无需更新，使用默认模式 `mode="node"`）

## Task 5: 更新 ParamsEditorBase.vue

- [x] SubTask 5.1: 检查并更新第187行调用（无需更新，使用默认模式 `mode="node"`）
- [x] SubTask 5.2: 检查并更新第260行调用（无需更新，使用默认模式 `mode="node"`）

## Task 6: 更新 NodeConfigFields.vue

- [x] SubTask 6.1: 检查并更新第203行调用（无需更新，使用默认模式 `mode="node"`）

## Task 7: 更新 ConditionRuleEditor.vue

- [x] SubTask 7.1: 检查并更新第341行调用（无需更新，使用默认模式 `mode="node"`）

## Task 8: 更新 SwitchRuleEditor.vue

- [x] SubTask 8.1: 检查并更新第441行调用（无需更新，使用默认模式 `mode="node"`）
- [x] SubTask 8.2: 检查并更新第645行调用（无需更新，使用默认模式 `mode="node"`）

## Task 9: 验证和测试

- [x] SubTask 9.1: 运行 `pnpm run typecheck` 验证类型正确性
- [x] SubTask 9.2: 运行 `pnpm run lint` 验证代码规范
- [x] SubTask 9.3: 运行 `pnpm run test` 验证功能正确性（21个测试全部通过）

# Task Dependencies

- Task 1-8 可并行执行
- Task 9 依赖 Task 1-8

# 备注

- AuthParamsEditor.vue 有4处调用使用 enableTemplate 和 useNodeInput，已按映射表更新
- 其他7个文件共12处调用未使用 enableTemplate 或 useNodeInput，保持使用默认 mode="node"
- ValueSourceSelector 的 mode 默认值设置为 'node' 以保持原有行为
