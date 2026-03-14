# HTTP请求节点错误状态码优雅处理 Spec

## Why
当前HTTP请求节点在遇到HTTP错误状态码(如404、500等)时会抛出错误并中断工作流执行。这种行为不符合实际业务需求,因为在许多场景下,即使HTTP请求返回错误状态码,工作流仍需要继续执行并处理错误响应。用户需要能够获取完整的响应信息(包括状态码、响应头、响应体),并根据状态码进行条件判断和后续处理。

## What Changes
- 修改HTTP请求节点执行器,不再对HTTP错误状态码抛出异常
- 确保节点的data属性返回完整的响应数据
- 确保节点的status字段返回HTTP状态码(如200、404、500等)
- 确保节点的headers字段返回响应头信息
- 所有HTTP状态码(包括4xx和5xx)都应被正常处理,不中断工作流执行
- 更新相关单元测试以验证错误状态码的优雅处理

## Impact
- Affected specs: HTTP请求节点执行逻辑、错误处理机制
- Affected code:
  - `backend/src/modules/workflow/executors/nodes/http-node.executor.ts` (修改错误处理逻辑)
  - `backend/src/modules/workflow/executors/nodes/__tests__/http-node.executor.spec.ts` (添加测试用例)

## ADDED Requirements

### Requirement: HTTP错误状态码不中断执行
系统应在遇到HTTP错误状态码时继续执行工作流,而不是抛出异常中断执行。

#### Scenario: 404状态码处理
- **WHEN** HTTP请求返回404状态码
- **THEN** 节点正常完成执行
- **AND** 不抛出异常
- **AND** 工作流继续执行后续节点

#### Scenario: 500状态码处理
- **WHEN** HTTP请求返回500状态码
- **THEN** 节点正常完成执行
- **AND** 不抛出异常
- **AND** 工作流继续执行后续节点

#### Scenario: 其他4xx状态码处理
- **WHEN** HTTP请求返回其他4xx状态码(如400、401、403等)
- **THEN** 节点正常完成执行
- **AND** 不抛出异常
- **AND** 工作流继续执行后续节点

#### Scenario: 其他5xx状态码处理
- **WHEN** HTTP请求返回其他5xx状态码(如502、503、504等)
- **THEN** 节点正常完成执行
- **AND** 不抛出异常
- **AND** 工作流继续执行后续节点

### Requirement: 完整的响应数据返回
节点应返回完整的HTTP响应信息,包括响应体、状态码和响应头。

#### Scenario: 返回响应体数据
- **WHEN** HTTP请求完成(无论状态码如何)
- **THEN** 节点的data属性包含完整的响应体数据
- **AND** 即使是错误响应,响应体也应被完整返回

#### Scenario: 返回HTTP状态码
- **WHEN** HTTP请求完成
- **THEN** 节点的status字段返回准确的HTTP状态码
- **AND** 状态码为数值类型(如200、404、500等)

#### Scenario: 返回响应头信息
- **WHEN** HTTP请求完成
- **THEN** 节点的headers字段返回响应头信息
- **AND** 响应头以对象形式返回

### Requirement: 网络错误处理
系统应区分HTTP错误状态码和网络错误,网络错误仍应抛出异常。

#### Scenario: 网络连接失败
- **WHEN** HTTP请求因网络问题失败(如DNS解析失败、连接超时等)
- **THEN** 节点抛出异常
- **AND** 记录错误日志

#### Scenario: 请求超时
- **WHEN** HTTP请求超时
- **THEN** 节点抛出异常
- **AND** 记录超时日志

### Requirement: 与重试机制的兼容性
错误状态码处理应与现有的重试机制兼容。

#### Scenario: 错误状态码触发重试
- **WHEN** HTTP请求返回错误状态码且配置了重试次数
- **THEN** 按照重试配置进行重试
- **AND** 重试逻辑应正确处理错误状态码

#### Scenario: 重试后仍为错误状态码
- **WHEN** 所有重试均返回错误状态码
- **THEN** 返回最后一次请求的响应信息
- **AND** 不抛出异常
- **AND** 工作流继续执行

## MODIFIED Requirements
无

## REMOVED Requirements
无
