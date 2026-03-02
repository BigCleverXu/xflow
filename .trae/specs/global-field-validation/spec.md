# 全局属性名称标准化修复规格

## Why
当前系统中各编辑器组件（请求头、请求体、鉴权参数、输入/输出变量）的属性名称输入缺少统一的命名规范验证，可能导致：
1. 属性名称包含非法字符，影响后续数据处理
2. 属性名称格式不一致，降低代码可维护性
3. 与后端接口或数据库字段命名规范不匹配

## What Changes
- 为所有属性名称输入字段添加正则表达式验证：`^[a-zA-Z_][a-zA-Z0-9_]*$`
- 在验证失败时显示友好的错误提示
- 保留现有的重复值判断校验功能
- 统一各编辑器的验证提示样式

## Impact
- Affected specs: HTTP请求节点配置、输入/输出变量配置
- Affected code:
  - `src/components/HeadersEditor.vue` - 请求头键名验证
  - `src/components/BodyParamsEditor.vue` - 请求体参数名验证
  - `src/components/AuthParamsEditor.vue` - 鉴权参数名验证
  - `src/components/OutputVariableItem.vue` - 输出变量名验证
  - `src/components/InputVariableItem.vue` - 输入变量名验证

---

## ADDED Requirements

### Requirement: 属性名称格式验证
系统 SHALL 对所有用户输入的属性名称进行格式验证，确保符合命名规范。

#### 验证规则
- 正则表达式：`^[a-zA-Z_][a-zA-Z0-9_]*$`
- 只能包含字母、数字或下划线
- 必须以字母或下划线开头
- 不能以数字开头
- 不能包含空格、连字符、中文等特殊字符

#### Scenario: 有效属性名称
- **GIVEN** 用户输入属性名称
- **WHEN** 输入值为 `userName`、`_private`、`user_name`、`User123`
- **THEN** 验证通过，不显示错误提示

#### Scenario: 无效属性名称 - 数字开头
- **GIVEN** 用户输入属性名称
- **WHEN** 输入值为 `1user`、`123abc`
- **THEN** 验证失败，显示错误提示"只能以字母或下划线开头"

#### Scenario: 无效属性名称 - 包含特殊字符
- **GIVEN** 用户输入属性名称
- **WHEN** 输入值为 `user-name`、`user name`、`用户名`、`user.name`
- **THEN** 验证失败，显示错误提示"只能包含字母、数字或下划线"

#### Scenario: 空值处理
- **GIVEN** 用户清空属性名称输入框
- **WHEN** 输入值为空字符串
- **THEN** 不触发格式验证（空值由必填验证处理）

### Requirement: 重复值判断保留
系统 SHALL 保留现有的重复值判断校验功能，与新增的格式验证并存。

#### Scenario: 格式错误与重复同时存在
- **GIVEN** 用户输入属性名称
- **WHEN** 输入值格式错误且与已有属性重复
- **THEN** 同时显示格式错误提示和重复提示

#### Scenario: 格式正确但重复
- **GIVEN** 用户输入属性名称
- **WHEN** 输入值格式正确但与已有属性重复
- **THEN** 仅显示重复提示

### Requirement: 统一错误提示样式
系统 SHALL 在各编辑器组件中使用统一的错误提示样式。

#### 错误提示规范
- 输入框边框：红色边框 (`ring-1 ring-red-300 border-red-300`)
- 提示文字：红色小字体 (`text-xs text-red-500`)
- 提示位置：输入框下方

---

## MODIFIED Requirements

### Requirement: HeadersEditor.vue 键名验证
**现有需求**：验证键名是否重复
**修改后**：验证键名格式 + 验证键名是否重复

### Requirement: BodyParamsEditor.vue 参数名验证
**现有需求**：验证参数名是否重复
**修改后**：验证参数名格式 + 验证参数名是否重复

### Requirement: AuthParamsEditor.vue 参数名验证
**现有需求**：验证参数名是否重复
**修改后**：验证参数名格式 + 验证参数名是否重复

### Requirement: OutputVariableItem.vue 变量名验证
**现有需求**：验证变量名是否重复
**修改后**：验证变量名格式 + 验证变量名是否重复

### Requirement: InputVariableItem.vue 变量名验证
**现有需求**：验证变量名是否重复
**修改后**：验证变量名格式 + 验证变量名是否重复
