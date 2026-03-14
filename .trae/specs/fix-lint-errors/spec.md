# 修复 Lint 错误 Spec

## Why
前端项目存在 78 个 lint errors 和 17 个 warnings，影响代码质量和可维护性。需要修复这些错误以确保代码符合规范。

## What Changes
- 删除所有未使用的变量、导入、方法和类型定义
- 修复未定义的变量引用（添加缺失的导入）
- 修复空对象类型问题
- 修复空块语句
- 修复不必要的转义字符
- 修复不安全的函数类型定义
- 修复 Vue 模板中未使用的变量

## Impact
- Affected specs: 无
- Affected code: 
  - e2e/fixtures/index.ts
  - src/components/*.vue
  - src/composables/*.ts
  - src/config/*.ts
  - src/nodes/**/*.ts
  - src/stores/*.ts
  - src/views/*.vue
  - tests/**/*.ts

## ADDED Requirements

### Requirement: 删除未使用的导入和变量
系统 SHALL 删除所有未使用的导入语句和变量声明，不允许使用下划线前缀来忽略未使用警告。

#### Scenario: 删除未使用的导入
- **WHEN** 文件中存在导入但未使用的变量
- **THEN** 直接删除该导入语句

#### Scenario: 删除未使用的变量声明
- **WHEN** 代码中声明了变量但从未使用
- **THEN** 直接删除该变量声明

### Requirement: 修复缺失的导入
系统 SHALL 为未定义的变量添加正确的导入语句。

#### Scenario: 添加缺失的 Vue 导入
- **WHEN** 代码中使用了 ref 或 computed 但未导入
- **THEN** 从 vue 添加相应的导入

### Requirement: 修复类型问题
系统 SHALL 修复所有类型相关的 lint 错误。

#### Scenario: 修复空对象类型
- **WHEN** 使用 `{}` 作为类型
- **THEN** 根据实际用途替换为 `object`、`unknown` 或具体类型

#### Scenario: 修复不安全的函数类型
- **WHEN** 使用 `Function` 作为类型
- **THEN** 使用明确的函数签名类型

### Requirement: 修复代码结构问题
系统 SHALL 修复代码结构相关的 lint 错误。

#### Scenario: 修复空块语句
- **WHEN** 存在空的 catch 或 if 块
- **THEN** 添加适当的处理逻辑或注释说明

#### Scenario: 修复不必要的转义字符
- **WHEN** 正则表达式中存在不必要的转义
- **THEN** 移除多余的转义字符

### Requirement: 修复 Vue 模板问题
系统 SHALL 修复 Vue 模板中的 lint 错误。

#### Scenario: 修复模板中未使用的变量
- **WHEN** v-for 循环中定义了未使用的索引变量
- **THEN** 删除未使用的变量或重命名以表明意图
