# 修复执行日志搜索功能 Spec

## Why
执行日志面板的文本搜索和时间范围搜索功能无法正常工作，导致用户无法有效筛选和查找日志信息。

## What Changes
- 修复文本搜索功能：在文本输入时触发过滤操作
- 修复时间范围搜索功能：正确绑定时间范围选择器的值
- **BREAKING**: 无

## Impact
- Affected specs: 日志过滤功能
- Affected code: 
  - src/components/LogPanel.vue
  - src/stores/log.ts

## ADDED Requirements

### Requirement: 文本搜索功能
系统应当在用户输入搜索文本时实时过滤日志列表。

#### Scenario: 用户输入搜索文本
- **WHEN** 用户在搜索框中输入文本
- **THEN** 系统应立即调用 applyFilters() 方法，根据搜索条件过滤日志

### Requirement: 时间范围搜索功能
系统应当正确显示和应用时间范围过滤条件。

#### Scenario: 用户选择时间范围
- **WHEN** 用户选择时间范围（如"最近1小时"）
- **THEN** 系统应正确显示所选时间范围，并调用 API 获取过滤后的日志

#### Scenario: 用户清除时间范围
- **WHEN** 用户选择"全部时间"
- **THEN** 系统应清除时间范围过滤条件并重新加载日志

## MODIFIED Requirements

### Requirement: 搜索输入处理
在 LogPanel.vue 中，`handleSearchChange` 方法需要在设置搜索条件后调用 `applyFilters()` 方法。

**修改前**:
```typescript
const handleSearchChange = (value: string | number) => {
  setSearchFilter(String(value) || undefined)
}
```

**修改后**:
```typescript
const handleSearchChange = async (value: string | number) => {
  setSearchFilter(String(value) || undefined)
  await applyFilters()
}
```

### Requirement: 时间范围选择器绑定
在 LogPanel.vue 中，时间范围选择器需要正确绑定到 filter 的 startTime 和 endTime。

**修改前**:
```vue
<Select model-value="all" @update:model-value="handleTimeRangeChange">
```

**修改后**:
```vue
<Select :model-value="currentTimeRange" @update:model-value="handleTimeRangeChange">
```

需要添加计算属性 `currentTimeRange` 来根据 filter.startTime 和 filter.endTime 确定当前选择的时间范围。

## REMOVED Requirements
无
