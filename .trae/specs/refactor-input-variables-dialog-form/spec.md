# InputVariablesDialog 表单重构 Spec

## Why
当前 `InputVariablesDialog.vue` 组件使用手动表单验证和状态管理，代码复杂且难以维护。使用 shadcn-vue Form 组件体系可以：
- 利用 vee-validate + zod 实现声明式表单验证
- 统一表单数据管理，减少手动状态追踪
- 提升代码可维护性和扩展性
- 与项目其他表单组件保持一致的模式

## What Changes
- 使用 `useZodForm` composable 替代手动表单状态管理
- 使用 `FormField`、`FormItem`、`FormLabel`、`FormControl`、`FormMessage` 组件重构表单结构
- 创建动态 Zod schema 用于验证动态变量字段
- 移除手动的 `isVariableValid`、`jsonErrors`、`isValid` 计算逻辑
- 保留原有的功能和交互体验（展开/折叠子属性、类型图标、必填标记等）

## Impact
- Affected specs: 无
- Affected code: `src/components/variables/InputVariablesDialog.vue`

## ADDED Requirements

### Requirement: 动态表单 Schema 生成
系统 SHALL 根据传入的 `variables` prop 动态生成 Zod 验证 schema。

#### Scenario: 必填字段验证
- **WHEN** 变量的 `required` 属性为 `true`
- **THEN** 该字段必须填写，否则显示验证错误

#### Scenario: JSON 格式验证
- **WHEN** 变量类型为 `OBJECT` 或 `ARRAY`
- **THEN** 输入值必须是有效的 JSON 格式

#### Scenario: 数字类型验证
- **WHEN** 变量类型为 `NUMBER`
- **THEN** 输入值必须是有效的数字

### Requirement: 表单字段渲染
系统 SHALL 使用 shadcn-vue Form 组件体系渲染表单字段。

#### Scenario: 字段组件映射
- **WHEN** 渲染表单字段
- **THEN** 根据数据类型使用对应的输入组件：
  - STRING: Input
  - NUMBER: Input (type="number")
  - BOOLEAN: Select
  - OBJECT/ARRAY: MonacoEditor
  - 其他: Input

#### Scenario: 验证错误显示
- **WHEN** 字段验证失败
- **THEN** 使用 FormMessage 组件显示错误信息

### Requirement: 子属性支持
系统 SHALL 支持嵌套子属性的表单验证和渲染。

#### Scenario: 子属性展开
- **WHEN** 变量有 `children` 且类型不是 OBJECT/ARRAY
- **THEN** 显示展开按钮，点击后展示子属性表单

#### Scenario: 子属性验证
- **WHEN** 子属性为必填且未填写
- **THEN** 显示验证错误

### Requirement: 表单提交处理
系统 SHALL 在表单验证通过后处理提交。

#### Scenario: 提交数据转换
- **WHEN** 用户点击执行按钮且表单验证通过
- **THEN** 将 JSON 字符串解析为对象/数组，将数字字符串转换为数字类型

#### Scenario: 提交后重置
- **WHEN** 表单提交成功
- **THEN** 重置所有字段值为空

## MODIFIED Requirements

### Requirement: 表单状态管理
原有手动管理的 `localVariables`、`jsonErrors`、`isValid` 状态将被 `useZodForm` 提供的 `values`、`errors`、`isValid` 替代。

### Requirement: 验证逻辑
原有的 `isVariableValid`、`handleValueChange` 函数将被 Zod schema 验证替代。

## REMOVED Requirements

### Requirement: 手动 JSON 错误管理
**Reason**: 使用 Zod schema 自动验证 JSON 格式
**Migration**: 移除 `jsonErrors` ref 和相关手动验证逻辑

### Requirement: 手动必填验证
**Reason**: 使用 Zod schema 的 required 验证
**Migration**: 移除 `isVariableValid` 函数中的必填检查逻辑
