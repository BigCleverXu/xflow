# Checklist

## AuthParamsEditor.vue 更新验证

- [x] 第313行调用已更新 mode="rich" (原 enableTemplate + useNodeInput)
- [x] 第376行调用已更新 mode="simple" (原 enableTemplate)
- [x] 第470行调用已更新 mode="simple" (原 enableTemplate)
- [x] 第533行调用已更新 mode="simple" (原 enableTemplate)

## HeadersEditor.vue 更新验证

- [x] 第544行调用无需更新（使用默认 mode="node"）
- [x] 第604行调用无需更新（使用默认 mode="node"）

## BodyParamsEditor.vue 更新验证

- [x] 第384行调用无需更新（使用默认 mode="node"）
- [x] 第448行调用无需更新（使用默认 mode="node"）

## QueryParamsEditor.vue 更新验证

- [x] 第111行调用无需更新（使用默认 mode="node"）
- [x] 第167行调用无需更新（使用默认 mode="node"）

## ParamsEditorBase.vue 更新验证

- [x] 第187行调用无需更新（使用默认 mode="node"）
- [x] 第260行调用无需更新（使用默认 mode="node"）

## NodeConfigFields.vue 更新验证

- [x] 第203行调用无需更新（使用默认 mode="node"）

## ConditionRuleEditor.vue 更新验证

- [x] 第341行调用无需更新（使用默认 mode="node"）

## SwitchRuleEditor.vue 更新验证

- [x] 第441行调用无需更新（使用默认 mode="node"）
- [x] 第645行调用无需更新（使用默认 mode="node"）

## 类型检查验证

- [x] pnpm run typecheck 通过
- [x] pnpm run lint 通过
- [x] pnpm run test 通过（21个测试全部通过）
