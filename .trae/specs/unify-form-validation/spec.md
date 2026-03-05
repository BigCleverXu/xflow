# 统一节点表单校验方式 Spec

## Why
当前系统存在校验行为不一致的问题：变量重复校验会在编辑时实时检测并禁用提交按钮，而部分必填项校验（如变量名称为空、HTTP参数key为空）却在点击保存后才通过toast提示错误。这种不一致的用户体验会让用户困惑，降低系统的可用性和专业性。

## What Changes
- 统一所有校验的触发时机为实时校验
- 统一错误提示方式为字段级红色边框+错误文本
- 统一提交按钮的禁用逻辑，当存在任何校验错误时禁用提交按钮
- 移除保存时的toast错误提示，改为实时显示在对应字段下方
- **BREAKING**: 移除 saveConfig 方法中的 validateVariables 和 validateHttpParams 校验逻辑，改为在编辑器组件中实时校验

## Impact
- Affected specs: 节点配置系统、表单校验系统
- Affected code: 
  - `src/composables/useNodeConfig.ts` - 移除保存时的校验逻辑，添加实时校验状态
  - `src/composables/useNodeValidation.ts` - 增强校验逻辑，支持更多字段类型
  - `src/components/NodeConfig.vue` - 统一错误提示和按钮禁用逻辑
  - `src/components/InputVariablesEditor.vue` - 添加变量名称为空的实时校验
  - `src/components/OutputVariablesEditor.vue` - 添加变量名称为空的实时校验
  - `src/components/HeadersEditor.vue` - 添加参数key为空的实时校验
  - `src/components/BodyParamsEditor.vue` - 添加参数key为空的实时校验
  - `src/components/AuthParamsEditor.vue` - 添加参数key为空的实时校验

## ADDED Requirements

### Requirement: 统一的校验触发时机
所有表单校验应在用户输入时实时触发，而不是在提交时才触发。

#### Scenario: 实时校验触发
- **WHEN** 用户在任意表单字段中输入或修改内容
- **THEN** 系统应立即执行该字段的校验
- **AND** 如果校验失败，立即在字段下方显示错误提示
- **AND** 如果校验失败，立即禁用提交按钮

#### Scenario: 校验状态同步
- **WHEN** 用户修正了校验错误
- **THEN** 错误提示应立即消失
- **AND** 提交按钮应立即恢复可用状态（如果没有其他错误）

### Requirement: 统一的错误提示方式
所有校验错误应使用统一的视觉呈现方式。

#### Scenario: 字段级错误提示
- **WHEN** 任意字段校验失败
- **THEN** 该字段应显示红色边框
- **AND** 在字段下方显示红色错误文本
- **AND** 错误文本应清晰说明问题所在

#### Scenario: 错误提示位置
- **WHEN** 字段校验失败
- **THEN** 错误提示应紧邻该字段显示
- **AND** 不应使用全局toast或alert提示字段级错误

### Requirement: 统一的提交按钮控制
提交按钮的禁用状态应基于所有校验结果统一控制。

#### Scenario: 提交按钮禁用条件
- **WHEN** 存在任意校验错误
- **THEN** 提交按钮应被禁用
- **AND** 禁用状态应实时更新

#### Scenario: 提交按钮启用条件
- **WHEN** 所有校验错误都已修正
- **THEN** 提交按钮应恢复可用状态

### Requirement: 变量名称空值校验
输入变量和输出变量的名称字段应进行空值校验。

#### Scenario: 变量名称为空
- **WHEN** 用户创建或编辑变量时
- **AND** 变量名称为空或仅包含空白字符
- **THEN** 该变量项应显示红色边框
- **AND** 在变量名称输入框下方显示"变量名称不能为空"
- **AND** 提交按钮应被禁用

### Requirement: HTTP参数key空值校验
HTTP请求节点的参数key字段应进行空值校验。

#### Scenario: 鉴权参数key为空
- **WHEN** 用户在鉴权参数编辑器中
- **AND** 参数key为空或仅包含空白字符
- **THEN** 该参数项应显示红色边框
- **AND** 显示"参数key不能为空"
- **AND** 提交按钮应被禁用

#### Scenario: 请求头参数key为空
- **WHEN** 用户在请求头参数编辑器中
- **AND** 参数key为空或仅包含空白字符
- **THEN** 该参数项应显示红色边框
- **AND** 显示"参数key不能为空"
- **AND** 提交按钮应被禁用

#### Scenario: 请求体参数key为空
- **WHEN** 用户在请求体参数编辑器中
- **AND** 参数key为空或仅包含空白字符
- **THEN** 该参数项应显示红色边框
- **AND** 显示"参数key不能为空"
- **AND** 提交按钮应被禁用

## MODIFIED Requirements

### Requirement: 节点配置保存流程
移除保存时的校验逻辑，所有校验应在编辑时完成。

**原有流程**：
1. 用户点击保存按钮
2. 执行 validateVariables 校验变量名称
3. 执行 validateHttpParams 校验HTTP参数
4. 执行 validateConfig 校验其他配置
5. 如果校验失败，显示toast错误提示
6. 如果校验成功，保存配置

**修改后流程**：
1. 用户编辑表单时实时校验
2. 如果存在校验错误，禁用保存按钮
3. 用户点击保存按钮（此时已确保无校验错误）
4. 直接保存配置

### Requirement: 校验错误状态管理
增强校验错误状态的管理，支持多种类型的校验错误。

**原有实现**：
- validationErrors：仅包含节点名称和配置字段的错误
- hasDuplicateVariables：变量重复错误
- hasDuplicateHttpParams：HTTP参数重复错误

**修改后实现**：
- validationErrors：包含所有字段的校验错误
- hasEmptyVariableNames：变量名称为空错误
- hasEmptyHttpParamKeys：HTTP参数key为空错误
- hasDuplicateVariables：变量重复错误
- hasDuplicateHttpParams：HTTP参数重复错误
- hasValidationErrors：综合校验错误状态（计算属性）

## REMOVED Requirements

### Requirement: 保存时的toast错误提示
**Reason**: 所有校验错误应在编辑时实时显示，不需要在保存时再次提示。
**Migration**: 移除 saveConfig 方法中的 toast.error 调用，改为在编辑器组件中实时显示错误。
