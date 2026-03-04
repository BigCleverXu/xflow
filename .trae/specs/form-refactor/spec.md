# 表单组件系统性重构规范

## Why
当前项目中的表单组件存在验证逻辑分散、错误提示不统一、状态管理混乱等问题。通过引入 shadcn-vue Form 组件库和 Zod 验证方案，可以统一表单处理模式，提升代码可维护性和用户体验。

## What Changes
- 引入 Zod 依赖包用于表单验证
- 创建 shadcn-vue Form 组件（FormField, FormControl, FormLabel, FormMessage, FormItem 等）
- 创建 vee-validate 相关配置和适配器
- 重构所有表单输入组件以使用统一的 Form 组件和 Zod 验证
- 统一错误提示样式和交互模式
- **BREAKING** 现有表单验证逻辑将被 Zod schema 替代

## Impact
- Affected specs: 表单输入、数据验证、错误处理
- Affected code:
  - `src/components/ui/form/` (新建)
  - `src/composables/useNodeValidation.ts`
  - `src/components/NodeConfig.vue`
  - `src/components/InputVariableItem.vue`
  - `src/components/InputVariablesEditor.vue`
  - `src/components/OutputPropertiesEditor.vue`
  - `src/components/HeadersEditor.vue`
  - `src/components/BodyParamsEditor.vue`
  - `src/components/AuthParamsEditor.vue`
  - `src/components/ConditionRuleEditor.vue`
  - `src/components/SwitchRuleEditor.vue`
  - `src/components/ValueSourceSelector.vue`
  - `src/utils/validationUtils.ts`

## ADDED Requirements

### Requirement: Form 组件库集成
系统 SHALL 提供 shadcn-vue Form 组件库的完整实现，包括 FormField, FormControl, FormLabel, FormMessage, FormItem 等核心组件。

#### Scenario: Form 组件正常工作
- **WHEN** 开发者使用 Form 组件包裹表单输入
- **THEN** 表单应自动处理验证状态、错误显示和可访问性属性

### Requirement: Zod 验证集成
系统 SHALL 使用 Zod 作为表单验证的核心方案，所有表单验证规则通过 Zod schema 定义。

#### Scenario: Zod schema 验证
- **WHEN** 用户提交表单或修改字段
- **THEN** 系统应使用 Zod schema 进行验证并返回类型安全的验证结果

### Requirement: 统一错误提示
系统 SHALL 提供统一的表单错误提示机制，所有验证错误通过 FormMessage 组件显示。

#### Scenario: 验证错误显示
- **WHEN** 表单字段验证失败
- **THEN** 应在字段下方显示红色错误提示文本，并高亮输入框

### Requirement: 表单状态管理
系统 SHALL 使用 vee-validate 进行表单状态管理，支持表单级别和字段级别的状态追踪。

#### Scenario: 表单状态追踪
- **WHEN** 用户修改表单内容
- **THEN** 系统应追踪 touched、dirty、valid 等状态

## MODIFIED Requirements

### Requirement: 节点配置表单验证
节点配置表单 SHALL 使用 Zod schema 定义验证规则，替代现有的 useNodeValidation composable 中的手动验证逻辑。

#### Scenario: 节点名称验证
- **WHEN** 用户输入节点名称
- **THEN** 系统应实时验证名称非空，并在为空时显示错误提示

#### Scenario: 必填字段验证
- **WHEN** 用户提交包含必填字段的表单
- **THEN** 系统应验证所有必填字段已填写

### Requirement: 变量编辑器验证
输入变量和输出属性编辑器 SHALL 使用 Zod schema 验证变量名称格式和唯一性。

#### Scenario: 变量名格式验证
- **WHEN** 用户输入变量名
- **THEN** 系统应验证名称符合标识符规范（字母或下划线开头，只包含字母、数字、下划线）

#### Scenario: 变量名唯一性验证
- **WHEN** 用户输入重复的变量名
- **THEN** 系统应显示"变量名已存在"错误提示

### Requirement: HTTP 参数编辑器验证
HeadersEditor、BodyParamsEditor、AuthParamsEditor SHALL 使用统一的表单组件和 Zod 验证。

#### Scenario: 参数键名验证
- **WHEN** 用户输入参数键名
- **THEN** 系统应验证键名格式正确且不重复

## REMOVED Requirements

### Requirement: 手动验证逻辑
**Reason**: 被 Zod schema 验证替代
**Migration**: 将现有 validateField、validateNodeName、validateNodeProperties 等函数迁移为 Zod schema 定义

### Requirement: 分散的错误状态管理
**Reason**: 统一由 vee-validate 和 Form 组件管理
**Migration**: 移除各组件中的 validationErrors ref，使用 Form 组件提供的错误状态
