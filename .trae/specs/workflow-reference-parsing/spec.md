# 工作流执行时引用参数解析 Spec

## Why
当前工作流在执行时，节点的属性（如HTTP节点URL、请求头、请求体等）如果使用引用参数（如 `$variable.name` 或 `{{variable}}`），无法自动解析为实际值，导致工作流无法正确执行。

## What Changes
- 在工作流执行时，对所有节点属性进行引用参数解析
- 支持两种引用语法：`$variable.path` 和 `{{variable}}`
- 引用参数可以从输入变量和前置节点输出中获取
- **BREAKING**: 如果属性值完全匹配引用格式但无法解析，将抛出错误

## Impact
- Affected specs: 工作流执行流程
- Affected code: `workflow.service.ts` 的 `execute` 方法

## ADDED Requirements
### Requirement: 引用参数解析功能
系统 SHALL 在执行工作流时自动解析节点属性中的引用参数

#### Scenario: 解析输入变量引用
- **GIVEN** HTTP节点的URL属性值为 `$input.url`
- **AND** 输入变量包含 `url: "https://api.example.com"`
- **WHEN** 工作流执行时
- **THEN** URL属性被解析为 `"https://api.example.com"`

#### Scenario: 解析双花括号语法引用
- **GIVEN** HTTP节点的body属性值为 `{{input.data}}`
- **AND** 输入变量包含 `data: { name: "test" }`
- **WHEN** 工作流执行时
- **THEN** body属性被解析为 `{ name: "test" }`

#### Scenario: 解析前置节点输出引用
- **GIVEN** 条件节点的条件值为 `$start.userId`
- **AND** 开始节点的输出包含 `userId: "123"`
- **WHEN** 工作流执行时
- **THEN** 条件值被解析为 `"123"`

#### Scenario: 引用无法解析时
- **GIVEN** 节点属性值为 `$input.missingField`
- **AND** 上下文中不存在 `missingField`
- **WHEN** 工作流执行时
- **THEN** 抛出 BadRequestException 说明无法解析的引用

## MODIFIED Requirements
### Requirement: execute 方法
修改 `workflow.service.ts` 的 `execute` 方法，在执行节点前对所有属性进行引用参数解析

## REMOVED Requirements
无
