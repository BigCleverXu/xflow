# 可复用分页组件 Spec

## Why
当前前端分页 UI 代码在 `ExecutionList.vue`、`WorkflowList.vue` 等多个视图中重复实现，每次需要分页功能时都需要重新编写相同逻辑，导致：
1. 代码冗余，维护成本高
2. 分页逻辑不一致
3. 开发效率低下

## What Changes
- 创建统一的 `Pagination.vue` 可复用分页组件
- 集成 `usePagination` 逻辑和 UI
- 替换所有现有分页实现
- 提供灵活的配置选项

## Impact
- 新增组件：`src/components/ui/pagination/Pagination.vue`
- 修改组件：`ExecutionList.vue`、`WorkflowList.vue`
- 新增依赖：无（复用现有 `usePagination`）
- 组件 API 与现有 `usePagination` 保持兼容

## ADDED Requirements

### Requirement: 可配置的分页组件
系统应提供一个可配置的 `Pagination.vue` 组件，支持以下功能：

#### Scenario: 基础分页显示
- **WHEN** 父组件传入 `modelValue`（当前页码）和 `total`（总条数）
- **THEN** 组件显示总页数、上一页/下一页按钮、可点击的页码按钮

#### Scenario: 上一页/下一页导航
- **WHEN** 用户点击"上一页"按钮且当前页码大于 1
- **THEN** 组件触发 `update:modelValue` 事件，值为当前页码减 1
- **WHEN** 用户点击"下一页"按钮且当前页码小于总页数
- **THEN** 组件触发 `update:modelValue` 事件，值为当前页码加 1

#### Scenario: 直接跳转页码
- **WHEN** 用户点击可见的页码按钮（1, 2, 3...）
- **THEN** 组件触发 `update:modelValue` 事件，值为对应的页码

#### Scenario: 页码大小选择
- **WHEN** 父组件传入 `pageSizeOptions` 数组（如 `[10, 20, 50, 100]`）
- **THEN** 组件显示页码大小选择下拉框
- **WHEN** 用户选择新的页码大小
- **THEN** 组件触发 `update:pageSize` 事件和 `page-size-change` 事件

#### Scenario: 自定义显示页码数量
- **WHEN** 父组件传入 `siblingCount`（默认 1）
- **THEN** 组件左右各显示 `siblingCount` 个页码按钮
- **WHEN** 总页数过多时显示省略号

### Requirement: 回调事件
系统应通过事件回调通知父组件分页状态变化：

#### Scenario: 页码变化回调
- **WHEN** 用户触发页码变化（点击按钮、跳转等）
- **THEN** 组件通过 `update:modelValue` 事件通知父组件
- **AND** 组件通过 `page-change` 回调函数通知父组件，参数为 `(page: number)`

#### Scenario: 每页数量变化回调
- **WHEN** 用户改变每页显示数量
- **THEN** 组件通过 `update:pageSize` 事件通知父组件
- **AND** 组件通过 `pagesize-change` 回调函数通知父组件，参数为 `(size: number)`

### Requirement: 禁用状态
- **WHEN** `disabled` 属性为 `true`
- **THEN** 所有按钮处于禁用状态

## MODIFIED Requirements

### Requirement: 统一分页组件使用
所有需要分页的视图应使用新的 `Pagination` 组件：
- `ExecutionList.vue` - 执行列表分页
- `WorkflowList.vue` - 工作流列表分页

## Component API

```typescript
interface PaginationProps {
  modelValue: number          // 当前页码（v-model）
  total: number              // 总条数
  pageSize?: number           // 每页显示数量（v-model:pageSize）
  pageSizeOptions?: number[] // 可选择的页码大小数组，默认 [10, 20, 50, 100]
  siblingCount?: number       // 当前页左右显示的页码数量，默认 1
  disabled?: boolean          // 是否禁用
  showPageSizeSelector?: boolean  // 是否显示页码大小选择器，默认 true
}

interface PaginationEvents {
  'update:modelValue': (page: number) => void
  'update:pageSize': (size: number) => void
  'page-change': (page: number) => void
  'pagesize-change': (size: number) => void
}
```
