# 执行实例列表搜索交互优化计划

## 背景
当前执行实例列表的筛选交互是即时触发搜索的：每次更改状态或时间筛选条件都会立即发起 API 请求。这导致用户如果想同时修改多个筛选条件，会触发多次不必要的请求。

## 目标
添加一个"搜索"按钮，用户设置完所有筛选条件后，点击搜索按钮才执行搜索，优化交互体验并减少不必要的 API 请求。

## 实现步骤

### 步骤 1: 移除即时搜索触发
修改 `ExecutionList.vue` 中的事件处理函数：
- `handleStatusChange`: 移除 `fetchExecutions()` 调用，仅更新状态值
- `handleStartTimeChange`: 移除 `fetchExecutions()` 调用，仅更新时间值
- `handleEndTimeChange`: 移除 `fetchExecutions()` 调用，仅更新时间值

### 步骤 2: 添加搜索按钮
在筛选条件区域添加一个"搜索"按钮：
- 位置：放在清空筛选按钮之前
- 样式：使用 primary variant，与刷新按钮区分
- 图标：使用 `Search` 图标 (lucide-vue-next)
- 点击事件：调用 `handleSearch` 函数

### 步骤 3: 实现搜索处理函数
创建 `handleSearch` 函数：
- 重置页码为 1
- 调用 `fetchExecutions()` 执行搜索

### 步骤 4: 更新清空筛选逻辑
修改 `handleClearFilters` 函数：
- 清空所有筛选条件后，立即执行搜索（保持当前行为，清空后显示全部数据）

### 步骤 5: 更新导入
在 `lucide-vue-next` 导入中添加 `Search` 图标

## 代码变更摘要

**文件**: `src/views/ExecutionList.vue`

1. 导入 `Search` 图标
2. 修改 `handleStatusChange` - 移除自动搜索
3. 修改 `handleStartTimeChange` - 移除自动搜索  
4. 修改 `handleEndTimeChange` - 移除自动搜索
5. 添加 `handleSearch` 函数
6. 在模板中添加搜索按钮
7. 保持 `handleClearFilters` 清空后自动搜索的行为

## 交互流程
1. 用户选择状态筛选条件 → 仅更新 UI，不搜索
2. 用户选择开始时间 → 仅更新 UI，不搜索
3. 用户选择结束时间 → 仅更新 UI，不搜索
4. 用户点击"搜索"按钮 → 执行搜索，更新列表
5. 用户点击"清空筛选" → 清空所有条件并自动搜索
