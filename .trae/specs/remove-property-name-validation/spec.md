# 移除节点属性名称必填校验规则 Spec

## Why
当前系统对开始节点的入参名称、出参节点的属性名称、HTTP请求节点的header/body/鉴权参数名称强制要求必填，这限制了用户在某些场景下的灵活性。用户可能需要先创建节点配置，稍后再补充属性名称，或者某些属性名称在特定场景下可以为空。

## What Changes
- 移除开始节点入参名称字段的必填校验规则
- 移除出参节点属性名称字段的必填校验规则
- 移除HTTP请求节点header属性名称字段的必填校验规则
- 移除HTTP请求节点body属性名称字段的必填校验规则
- 移除HTTP请求节点鉴权参数配置属性名称字段的必填校验规则

## Impact
- 受影响的功能：节点配置保存时的表单校验逻辑
- 受影响的代码文件：
  - `src/components/NodeConfig.vue` - 移除空值检查的计算属性
  - `src/components/InputVariableItem.vue` - 移除变量名称的必填提示
  - `src/components/OutputPropertyItem.vue` - 移除属性名称的必填提示
  - `src/components/HeadersEditor.vue` - 移除header键名的必填校验
  - `src/components/BodyParamsEditor.vue` - 移除body参数名的必填校验
  - `src/components/AuthParamsEditor.vue` - 移除鉴权参数名的必填校验
  - `src/utils/validationUtils.ts` - 调整验证逻辑，允许空值

## ADDED Requirements

### Requirement: 允许开始节点入参名称为空
系统应允许开始节点的入参名称字段为空值提交，不再强制要求必填。

#### Scenario: 创建开始节点时入参名称为空
- **WHEN** 用户创建或编辑开始节点时
- **THEN** 入参名称字段可以为空，系统不应阻止表单提交

### Requirement: 允许出参节点属性名称为空
系统应允许出参节点的属性名称字段为空值提交，不再强制要求必填。

#### Scenario: 创建出参节点时属性名称为空
- **WHEN** 用户创建或编辑出参节点时
- **THEN** 属性名称字段可以为空，系统不应阻止表单提交

### Requirement: 允许HTTP请求节点header属性名称为空
系统应允许HTTP请求节点的header属性名称字段为空值提交，不再强制要求必填。

#### Scenario: 配置HTTP请求节点header时属性名称为空
- **WHEN** 用户配置HTTP请求节点的header参数时
- **THEN** header属性名称字段可以为空，系统不应阻止表单提交

### Requirement: 允许HTTP请求节点body属性名称为空
系统应允许HTTP请求节点的body属性名称字段为空值提交，不再强制要求必填。

#### Scenario: 配置HTTP请求节点body时属性名称为空
- **WHEN** 用户配置HTTP请求节点的body参数时
- **THEN** body属性名称字段可以为空，系统不应阻止表单提交

### Requirement: 允许HTTP请求节点鉴权参数名称为空
系统应允许HTTP请求节点的鉴权参数配置属性名称字段为空值提交，不再强制要求必填。

#### Scenario: 配置HTTP请求节点鉴权参数时属性名称为空
- **WHEN** 用户配置HTTP请求节点的鉴权参数时
- **THEN** 鉴权参数属性名称字段可以为空，系统不应阻止表单提交

## MODIFIED Requirements

### Requirement: 属性名称验证规则调整
原有的属性名称验证规则要求名称不能为空，现修改为允许空值通过验证，但如果有值则必须符合命名规范（以字母或下划线开头，只能包含字母、数字或下划线）。

#### Scenario: 属性名称为空时验证通过
- **WHEN** 用户提交的属性名称为空字符串或空白字符
- **THEN** 验证通过，不显示错误提示

#### Scenario: 属性名称有值时验证格式
- **WHEN** 用户提交的属性名称有值
- **THEN** 系统验证名称格式是否符合规范（以字母或下划线开头，只能包含字母、数字或下划线）
