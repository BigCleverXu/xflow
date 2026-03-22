# ValueSourceSelector 组件调用方系统性更新 Spec

## Why

ValueSourceSelector 组件已完成重构，将 `enableTemplate` 和 `useNodeInput` 两个布尔值替换为单一的 `mode` 枚举属性。需要系统性检查并更新所有调用方，确保它们使用正确的 mode 值。

## What Changes

- 检索所有使用 ValueSourceSelector 的文件
- 分析每个调用的使用场景，确定正确的 mode 值
- 根据需要显式添加 mode 属性
- 验证更新后功能正常

## Impact

- Affected code:
  - src/components/http-params/AuthParamsEditor.vue
  - src/components/http-params/HeadersEditor.vue
  - src/components/http-params/BodyParamsEditor.vue
  - src/components/http-params/QueryParamsEditor.vue
  - src/components/http-params/ParamsEditorBase.vue
  - src/components/node-config/NodeConfigFields.vue
  - src/components/rules/ConditionRuleEditor.vue
  - src/components/rules/SwitchRuleEditor.vue

---

## MODIFIED Requirements

### Requirement: 分析各调用方使用场景

**原组件默认值**: 无 mode 时默认 'node'
**新组件默认值**: mode 默认为 'simple'

**各文件使用场景分析**:

#### 1. AuthParamsEditor.vue (4处调用)
- 用于认证参数的值来源选择
- 需要支持节点引用模式
- **建议**: 显式设置 `mode="node"`

#### 2. HeadersEditor.vue (2处调用)
- 用于 HTTP headers 的值来源选择
- 需要支持节点引用模式
- **建议**: 显式设置 `mode="node"`

#### 3. BodyParamsEditor.vue (2处调用)
- 用于 body 参数的值来源选择
- 需要支持节点引用模式
- **建议**: 显式设置 `mode="node"`

#### 4. QueryParamsEditor.vue (2处调用)
- 用于 query 参数的值来源选择
- 需要支持节点引用模式
- **建议**: 显式设置 `mode="node"`

#### 5. ParamsEditorBase.vue (2处调用)
- 用于通用参数编辑器的值来源选择
- 需要支持节点引用模式
- **建议**: 显式设置 `mode="node"`

#### 6. NodeConfigFields.vue (1处调用)
- 用于节点配置字段的值来源选择
- 需要支持节点引用模式
- **建议**: 显式设置 `mode="node"`

#### 7. ConditionRuleEditor.vue (1处调用)
- 用于条件规则的值来源选择
- 需要支持节点引用模式
- **建议**: 显式设置 `mode="node"`

#### 8. SwitchRuleEditor.vue (2处调用)
- 用于 Switch 规则的值来源选择
- 需要支持节点引用模式
- **建议**: 显式设置 `mode="node"`

### Requirement: 迁移策略

**迁移原则**:
1. 原来使用默认行为的调用（无 enableTemplate/useNodeInput），新默认 mode 为 'simple'，需改为 'node'
2. 显式传递 enableTemplate=true 或 useNodeInput=true 的调用，需按映射表转换
3. 保持功能不变，确保重构前后的行为一致

**模式映射**:
| 原配置 | 新 mode |
|--------|---------|
| 无配置（默认行为） | 'node' |
| enableTemplate=true | 'simple' |
| useNodeInput=true | 'rich' |

### Requirement: 验证策略

1. 运行 typecheck 确保类型正确
2. 运行 lint 确保代码规范
3. 运行相关单元测试
4. 手动检查各使用场景

---

## 迁移检查清单

- [ ] AuthParamsEditor.vue - 4处调用更新
- [ ] HeadersEditor.vue - 2处调用更新
- [ ] BodyParamsEditor.vue - 2处调用更新
- [ ] QueryParamsEditor.vue - 2处调用更新
- [ ] ParamsEditorBase.vue - 2处调用更新
- [ ] NodeConfigFields.vue - 1处调用更新
- [ ] ConditionRuleEditor.vue - 1处调用更新
- [ ] SwitchRuleEditor.vue - 2处调用更新
