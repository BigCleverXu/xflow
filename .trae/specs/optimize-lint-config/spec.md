# 优化 Lint 配置规范

## Why
当前项目的代码质量检查配置不够完善，前端项目缺少 ESLint 配置，后端项目的未使用代码检测规则不够严格。这导致代码库中可能存在未使用的导入、变量和函数，增加了代码维护成本和打包体积。

## What Changes
- 前端项目新增 ESLint 配置文件，启用严格的未使用代码检测规则
- 后端项目增强现有 ESLint 配置，添加更严格的未使用代码检测规则
- 统一前后端项目的 lint 命令配置，支持自动修复功能
- 配置 TypeScript 编译器选项以配合 ESLint 规则

## Impact
- Affected specs: 代码质量检查、开发工作流
- Affected code: 
  - `backend/.eslintrc.js`
  - `backend/package.json`
  - `package.json` (前端根目录)
  - 新增前端 ESLint 配置文件

## ADDED Requirements

### Requirement: 未使用导入检测
系统 SHALL 检测并报告所有导入但未使用的模块、变量、函数和类型。

#### Scenario: 检测未使用的命名导入
- **WHEN** 开发者导入模块中的变量或函数但未在代码中使用
- **THEN** lint 检查应报告错误，指出具体的未使用导入项

#### Scenario: 检测未使用的默认导入
- **WHEN** 开发者使用默认导入但未在代码中使用
- **THEN** lint 检查应报告错误，指出未使用的默认导入

### Requirement: 未使用变量检测
系统 SHALL 检测并报告所有定义但未使用的变量、函数、类和参数。

#### Scenario: 检测未使用的局部变量
- **WHEN** 开发者声明局部变量但未在后续代码中使用
- **THEN** lint 检查应报告错误，指出具体的未使用变量

#### Scenario: 检测未使用的函数参数
- **WHEN** 函数参数未被使用且未以下划线开头
- **THEN** lint 检查应报告错误

#### Scenario: 允许以下划线开头的未使用参数
- **WHEN** 函数参数以下划线开头（如 `_event`）
- **THEN** lint 检查应允许该参数未使用

### Requirement: 自动修复功能
系统 SHALL 提供自动修复功能以处理可自动修复的未使用代码问题。

#### Scenario: 自动移除未使用的导入
- **WHEN** 开发者运行 lint 命令带 `--fix` 参数
- **THEN** 系统应自动移除所有未使用的导入语句

#### Scenario: 自动修复报告
- **WHEN** 自动修复完成后
- **THEN** 系统应显示修复的文件和问题数量

### Requirement: 前端 ESLint 配置
前端项目 SHALL 配置 ESLint 以支持 Vue 3 和 TypeScript 的代码检查。

#### Scenario: Vue 单文件组件检查
- **WHEN** 开发者编写 Vue 单文件组件（.vue 文件）
- **THEN** ESLint 应能正确解析和检查 `<script>` 和 `<template>` 部分

#### Scenario: TypeScript 支持
- **WHEN** 开发者使用 TypeScript 语法
- **THEN** ESLint 应能正确解析类型注解和 TypeScript 特有语法

### Requirement: 统一的 Lint 命令
前后端项目 SHALL 提供统一的 lint 命令格式。

#### Scenario: 检查命令
- **WHEN** 开发者运行 `pnpm run lint`
- **THEN** 系统应执行代码检查并报告所有问题

#### Scenario: 修复命令
- **WHEN** 开发者运行 `pnpm run lint:fix`
- **THEN** 系统应自动修复可修复的问题并报告剩余问题

### Requirement: 错误信息清晰度
系统 SHALL 提供清晰的错误信息和修复建议。

#### Scenario: 错误位置信息
- **WHEN** 检测到未使用代码
- **THEN** 错误信息应包含文件路径、行号、列号和具体问题描述

#### Scenario: 修复建议
- **WHEN** 报告未使用代码错误
- **THEN** 应提供移除或重命名（如添加下划线前缀）的建议

## MODIFIED Requirements

### Requirement: 后端 ESLint 配置增强
后端项目现有的 ESLint 配置 SHALL 增强未使用代码检测规则。

原配置：
```javascript
'@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }]
```

新配置：
```javascript
'@typescript-eslint/no-unused-vars': [
  'error',
  {
    argsIgnorePattern: '^_',
    varsIgnorePattern: '^_',
    caughtErrorsIgnorePattern: '^_',
    destructuredArrayIgnorePattern: '^_',
    ignoreRestSiblings: true
  }
]
```

### Requirement: 后端新增 no-unused-imports 规则
后端项目 SHALL 配置 `@typescript-eslint/no-unused-vars` 规则以检测未使用的导入。

配置：
```javascript
'@typescript-eslint/no-unused-vars': [
  'error',
  {
    argsIgnorePattern: '^_',
    varsIgnorePattern: '^_',
    caughtErrorsIgnorePattern: '^_',
    destructuredArrayIgnorePattern: '^_',
    ignoreRestSiblings: true,
    args: 'after-used',
    vars: 'all'
  }
]
```
