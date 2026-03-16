# 组件重构优化检查清单

## 类型定义重构检查

- [x] ValueSource 接口已添加到 src/types/model/node.ts
- [x] QueryParamsEditor.vue 已更新使用公共 ValueSource
- [x] HeadersEditor.vue 已更新使用公共 ValueSource
- [x] BodyParamsEditor.vue 已更新使用公共 ValueSource
- [x] ValueSourceSelector.vue 已更新使用公共 ValueSource
- [x] ConditionRuleEditor.vue 已更新使用公共 ValueSource
- [x] SwitchRuleEditor.vue 已更新使用公共 ValueSource

## 工具函数合并检查

- [x] dataTypeHelpers.ts 中 TYPE_STYLES 已删除
- [x] typeUtils.ts 中 TYPE_LABELS 已删除
- [x] 类型相关函数统一使用 dataTypeHelpers 版本
- [x] 所有导入引用已更新

## 验证函数提取检查

- [x] isDuplicateKey 函数已添加到 validationUtils.ts
- [x] getKeyError 函数已添加到 validationUtils.ts
- [x] getParamError 函数已添加到 validationUtils.ts
- [x] findDuplicatesInLevel 函数已添加到 validationUtils.ts
- [x] findAllDuplicates 函数已添加到 validationUtils.ts
- [x] findEmptyNames 函数已添加到 validationUtils.ts
- [x] QueryParamsEditor.vue 已更新使用公共验证函数
- [x] HeadersEditor.vue 已更新使用公共验证函数
- [x] BodyParamsEditor.vue 已更新使用公共验证函数
- [x] InputVariablesEditor.vue 已更新使用公共验证函数
- [x] OutputVariablesEditor.vue 已更新使用公共验证函数
- [x] OutputPropertiesEditor.vue 已更新使用公共验证函数
- [x] OutputTypeEditor.vue 已更新使用公共验证函数

## 配置项提取检查

- [x] OPERATOR_OPTIONS 已添加到 nodeConstants.ts
- [x] getFilteredOperatorOptions 函数已添加到 nodeConstants.ts
- [x] ConditionRuleEditor.vue 已更新使用公共配置
- [x] SwitchRuleEditor.vue 已更新使用公共配置

## 验证检查

- [x] pnpm run typecheck 通过
- [x] pnpm run lint 通过
- [x] pnpm run test 通过 (538 tests passed)
