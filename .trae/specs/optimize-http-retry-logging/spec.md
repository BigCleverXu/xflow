# HTTP请求节点日志记录优化 Spec

## Why
当前HTTP请求节点的日志记录系统仅记录单次请求日志，无法有效追踪重试行为。在网络故障排查和性能分析时，缺少每次尝试的详细日志信息，导致难以定位问题和分析重试行为。需要优化日志系统以全面反映请求的重试过程。

## What Changes
- 修改日志记录逻辑，为每次请求尝试生成独立的日志条目
- 为每条日志添加尝试次数标识（如"Attempt 1/3"）
- 记录每次尝试的完整信息：时间戳、请求参数、响应状态码、响应时间
- 成功时汇总显示总尝试次数
- 失败时汇总显示总尝试次数及所有尝试的简要结果
- 统一日志格式，确保包含足够的上下文信息

## Impact
- Affected specs: HTTP请求节点执行日志
- Affected code:
  - `backend/src/modules/workflow/executors/nodes/http-node.executor.ts` (优化日志记录逻辑)
  - `backend/src/modules/workflow/executors/utils/node-execution-logger.ts` (可能需要扩展日志方法)
  - `backend/src/modules/workflow/executors/nodes/__tests__/http-node.executor.spec.ts` (添加测试用例)

## ADDED Requirements

### Requirement: 独立的请求尝试日志
系统应为每次请求尝试（包括初始请求和所有重试请求）生成独立的日志条目。

#### Scenario: 记录初始请求日志
- **WHEN** HTTP请求节点开始执行第一次请求
- **THEN** 生成一条独立的日志条目
- **AND** 日志包含"Attempt 1/N"标识（N为总尝试次数）

#### Scenario: 记录重试请求日志
- **WHEN** HTTP请求失败并触发重试
- **THEN** 为每次重试生成独立的日志条目
- **AND** 每条日志包含正确的尝试次数标识（如"Attempt 2/3"）

### Requirement: 完整的请求信息记录
每条请求尝试日志应包含完整的上下文信息。

#### Scenario: 记录请求参数
- **WHEN** 记录请求尝试日志
- **THEN** 日志包含请求方法、URL、请求头、请求体等信息

#### Scenario: 记录时间信息
- **WHEN** 记录请求尝试日志
- **THEN** 日志包含请求开始时间戳
- **AND** 日志包含响应时间（毫秒）

#### Scenario: 记录响应信息
- **WHEN** 请求完成（成功或失败）
- **THEN** 日志包含响应状态码
- **AND** 日志包含响应状态文本
- **AND** 日志包含响应数据或错误信息

### Requirement: 成功请求的汇总日志
当请求成功时，系统应提供汇总信息。

#### Scenario: 首次请求成功
- **WHEN** 第一次请求即成功
- **THEN** 记录成功日志
- **AND** 显示"成功（第1次尝试）"

#### Scenario: 重试后成功
- **WHEN** 经过多次重试后请求成功
- **THEN** 记录成功日志
- **AND** 显示总尝试次数（如"成功（共3次尝试）"）

### Requirement: 失败请求的汇总日志
当所有重试均失败时，系统应提供详细的失败汇总信息。

#### Scenario: 所有尝试失败
- **WHEN** 所有请求尝试均失败
- **THEN** 记录最终失败日志
- **AND** 显示总尝试次数
- **AND** 显示所有尝试的简要结果列表（如"第1次: 500 Internal Server Error, 第2次: Connection Timeout"）

### Requirement: 日志格式统一性
所有日志应遵循统一的格式规范。

#### Scenario: 日志格式一致性
- **WHEN** 生成任何请求日志
- **THEN** 使用统一的日志格式
- **AND** 包含必要的上下文信息
- **AND** 易于阅读和解析

### Requirement: 日志级别正确性
不同状态的请求应使用正确的日志级别。

#### Scenario: 成功请求日志级别
- **WHEN** 请求成功
- **THEN** 使用INFO或SUCCESS级别

#### Scenario: 重试请求日志级别
- **WHEN** 请求失败但还有重试机会
- **THEN** 使用WARNING级别

#### Scenario: 最终失败日志级别
- **WHEN** 所有重试均失败
- **THEN** 使用ERROR级别

## MODIFIED Requirements
无

## REMOVED Requirements
无
