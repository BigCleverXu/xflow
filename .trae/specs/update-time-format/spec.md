# 时间格式显示规范 Spec

## Why
当前系统中时间格式显示不一致，实例列表的"执行时长"以"X小时X分X秒"格式显示，执行详情页面的日志时间缺少毫秒信息。需要统一时间格式以满足精确的时间追踪需求。

## What Changes
- 实例列表中"执行时长"改为以秒(s)为单位显示，精确保留小数点后3位数字
- 执行详情页面中执行日志的时间格式改为"HH:mm:ss.SSS"格式（24小时制，包含毫秒）

## Impact
- Affected specs: 时间显示功能
- Affected code:
  - `src/views/ExecutionList.vue` - formatDuration 函数
  - `src/views/ExecutionDetail.vue` - formatTimestamp 函数
  - `tests/views/ExecutionList.test.ts` - 相关测试用例

## ADDED Requirements

### Requirement: 执行时长格式化显示
系统 SHALL 在实例列表中以秒(s)为单位显示执行时长，精确保留小数点后3位数字。

#### Scenario: 执行时长显示格式正确
- **WHEN** 用户查看执行实例列表
- **THEN** 执行时长列显示格式为 "X.XXXs"（如 "90.123s"、"1.500s"、"0.001s"）

#### Scenario: 执行时长计算准确
- **WHEN** 执行记录包含开始时间和结束时间
- **THEN** 系统计算时间差并转换为秒，保留3位小数

### Requirement: 执行日志时间格式化显示
系统 SHALL 在执行详情页面的日志列表中以"HH:mm:ss.SSS"格式显示时间。

#### Scenario: 日志时间显示格式正确
- **WHEN** 用户查看执行详情页面的日志列表
- **THEN** 时间列显示格式为 "HH:mm:ss.SSS"（如 "19:43:05.123"）

#### Scenario: 日志时间包含毫秒信息
- **WHEN** 日志记录包含时间戳
- **THEN** 显示的时间包含小时(24小时制)、分钟、秒以及毫秒信息，毫秒精确到3位数字
