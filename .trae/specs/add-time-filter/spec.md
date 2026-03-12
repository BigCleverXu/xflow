# 执行实例列表时间筛选功能 Spec

## Why
当前执行实例列表页面仅支持按状态筛选，无法按时间范围精确筛选执行实例。用户需要能够根据开始时间和结束时间（精确到时分秒）来筛选执行记录，以便快速定位特定时间段内的执行实例。

## What Changes
- 添加 shadcn-vue 的 date-picker 组件（支持日期时间选择）
- 后端 API 新增 `startTime` 和 `endTime` 查询参数支持
- 前端 API 层添加时间范围参数支持
- ExecutionList.vue 页面添加时间筛选 UI 组件
- 实现筛选条件的 URL 持久化

## Impact
- Affected specs: 执行实例列表查询功能
- Affected code:
  - `src/views/ExecutionList.vue` - 添加时间筛选 UI
  - `src/api/workflow-execution.ts` - 添加时间参数
  - `backend/src/modules/workflow-execution/workflow-execution.controller.ts` - 添加时间查询参数
  - `backend/src/modules/workflow-execution/workflow-execution.service.ts` - 添加时间筛选逻辑
  - `src/components/ui/` - 新增 date-picker 相关组件

## ADDED Requirements

### Requirement: 时间筛选 UI 组件
系统 SHALL 在执行实例列表页面提供时间筛选功能，允许用户选择开始时间和结束时间。

#### Scenario: 用户选择时间范围筛选
- **WHEN** 用户点击时间筛选器
- **THEN** 显示日期时间选择器，支持精确到时分秒的选择

#### Scenario: 时间格式验证
- **WHEN** 用户选择开始时间大于结束时间
- **THEN** 系统显示错误提示，阻止无效筛选

### Requirement: 后端时间筛选支持
系统 SHALL 在查询执行实例列表 API 中支持时间范围参数。

#### Scenario: 按时间范围查询
- **WHEN** 请求包含 `startTime` 和/或 `endTime` 参数
- **THEN** 返回符合时间范围内的执行实例

#### Scenario: 时间参数格式
- **WHEN** 时间参数传递到后端
- **THEN** 使用 17 位时间戳格式（YYYYMMDDHHmmssSSS）

### Requirement: 筛选条件持久化
系统 SHALL 在页面刷新或分页切换时保持筛选条件。

#### Scenario: URL 参数持久化
- **WHEN** 用户设置筛选条件
- **THEN** 筛选条件同步到 URL 查询参数

#### Scenario: 页面刷新恢复筛选
- **WHEN** 用户刷新页面
- **THEN** 从 URL 参数恢复筛选条件

### Requirement: 多条件组合筛选
系统 SHALL 支持时间筛选与状态筛选的组合使用。

#### Scenario: 组合筛选
- **WHEN** 用户同时设置状态和时间范围
- **THEN** 返回同时满足所有条件的执行实例
