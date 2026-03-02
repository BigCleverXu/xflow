# 类型转换兜底机制规格

## Why
当前系统在执行节点时，如果上游属性的类型与下游节点期望的类型不匹配，会导致数据类型不一致问题。需要在执行层面添加兜底机制，确保输出数据按照用户选择的类型进行转换，并在执行日志中记录转换过程。

## What Changes
- 在节点执行器中添加类型转换兜底逻辑
- 当上游数据类型与目标类型不匹配时，自动转换为用户选择的目标类型
- 在执行日志中记录类型转换信息
- 覆盖所有使用上游数据的场景（输出变量、请求参数等）

## Impact
- Affected specs: 节点执行器、输出变量处理
- Affected code:
  - `src/nodes/executors/nodes/endNode.ts` - 结束节点输出变量类型转换
  - `src/nodes/executors/utils/helpers.ts` - 添加通用类型转换工具函数
  - `src/nodes/executors/nodes/httpRequestNode.ts` - HTTP请求参数类型处理

---

## ADDED Requirements

### Requirement: 类型转换兜底机制
系统 SHALL 在执行节点时，对输出数据进行类型转换兜底处理，确保数据类型与用户选择的目标类型一致。

#### 转换规则
- **目标类型为 string**：将值转换为字符串（String()）
- **目标类型为 number**：将值转换为数字（Number()），转换失败时返回 0
- **目标类型为 boolean**：将值转换为布尔值（Boolean()）
- **目标类型为 object/array**：尝试 JSON 解析，失败时保持原值
- **目标类型为 any**：不进行转换

#### Scenario: string 类型转换
- **GIVEN** 目标类型为 string，上游值为数字 123
- **WHEN** 执行节点处理输出变量
- **THEN** 输出值为 "123"，日志记录类型转换信息

#### Scenario: number 类型转换
- **GIVEN** 目标类型为 number，上游值为字符串 "456"
- **WHEN** 执行节点处理输出变量
- **THEN** 输出值为 456，日志记录类型转换信息

#### Scenario: number 类型转换失败
- **GIVEN** 目标类型为 number，上游值为字符串 "abc"
- **WHEN** 执行节点处理输出变量
- **THEN** 输出值为 0，日志记录转换失败警告

#### Scenario: boolean 类型转换
- **GIVEN** 目标类型为 boolean，上游值为字符串 "true"
- **WHEN** 执行节点处理输出变量
- **THEN** 输出值为 true，日志记录类型转换信息

### Requirement: 执行日志记录类型转换
系统 SHALL 在执行日志中记录类型转换信息，便于用户调试和追踪数据流转。

#### 日志内容
- 转换前的原始值和类型
- 转换后的值和类型
- 转换是否成功
- 变量名称和来源

#### Scenario: 记录成功转换日志
- **GIVEN** 执行类型转换
- **WHEN** 转换成功
- **THEN** 日志级别为 INFO，记录转换详情

#### Scenario: 记录转换失败日志
- **GIVEN** 执行类型转换
- **WHEN** 转换失败（如字符串转数字失败）
- **THEN** 日志级别为 WARN，记录转换警告

---

## MODIFIED Requirements

### Requirement: endNode.ts 输出变量处理
**现有需求**：根据变量配置获取上游数据
**修改后**：获取上游数据后，根据目标类型进行类型转换，并记录日志

### Requirement: httpRequestNode.ts 参数处理
**现有需求**：根据配置获取上游数据作为请求参数
**修改后**：获取上游数据后，确保数据类型正确处理
