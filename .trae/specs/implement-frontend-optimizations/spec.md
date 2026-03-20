# 前端优化实施规格文档

## Why

根据《项目全面优化分析报告》，前端存在多个性能和代码质量问题需要修复，以确保：
- 前端构建配置合理，Bundle 大小可控
- 组件渲染性能优化，避免不必要的重渲染
- 代码质量提升，减少重复代码
- 所有单元测试通过，不破坏现有功能

## What Changes

### P1 优化项（本次实施）

1. **Vite chunkSizeWarningLimit 配置优化**
   - 将 `chunkSizeWarningLimit` 从 1000 降低至 500
   - 位置: `vite.config.ts:92`

2. **LogPanel 组件重构 - 提取 LogItem 组件**
   - 提取日志项渲染代码为独立 `<LogItem>` 组件
   - 消除虚拟滚动和非虚拟滚动模式的重复模板代码
   - 位置: `src/components/logs-info/LogPanel.vue:486-709`

3. **MonacoEditor resize 性能优化**
   - 将 `setTimeout` 防抖改为 `requestAnimationFrame`
   - 提升编辑器 resize 响应速度
   - 位置: `src/components/ui/monaco-editor/MonacoEditor.vue:429-439`

4. **useUpstreamNodes deep 监听优化**
   - 移除 `deep: true` 监听，改用显式依赖追踪
   - 提升大型流程图场景下的性能
   - 位置: `src/composables/useUpstreamNodes.ts:188-194`

### 约束条件

- **不修改现有功能**: 所有更改仅限性能优化和代码重构
- **测试通过**: 修改后必须运行 `pnpm run test` 验证
- **Lint 通过**: 修改后必须运行 `pnpm run lint` 验证
- **类型安全**: 所有更改必须通过 TypeScript 类型检查

## Impact

### 受影响的规格
- 无（纯优化任务，不涉及功能变更）

### 受影响的代码
- `vite.config.ts` - 构建配置
- `src/components/logs-info/LogPanel.vue` - 组件重构
- `src/components/logs-info/LogItem.vue` - 新增组件
- `src/components/ui/monaco-editor/MonacoEditor.vue` - resize 优化
- `src/composables/useUpstreamNodes.ts` - 监听优化

---

## ADDED Requirements

### Requirement: Vite 构建配置优化

系统 SHALL 提供合理的 Bundle 大小告警配置：

#### Scenario: chunkSizeWarningLimit 配置
- **WHEN** 构建产物超过 500KB
- **THEN** 显示警告信息，提醒优化

---

## MODIFIED Requirements

### Requirement: LogPanel 组件重构

LogPanel 组件 SHALL 将日志项渲染提取为独立组件：

#### Scenario: 提取 LogItem 组件
- **WHEN** 渲染日志列表项
- **THEN** 使用 `<LogItem>` 组件统一渲染

#### Scenario: 消除重复代码
- **WHEN** 虚拟滚动和非虚拟滚动模式渲染
- **THEN** 共用同一套 `<LogItem>` 组件，消除模板重复

### Requirement: MonacoEditor resize 优化

MonacoEditor 组件 SHALL 使用 requestAnimationFrame 优化 resize 性能：

#### Scenario: resize 事件处理
- **WHEN** 编辑器容器大小变化
- **THEN** 使用 `requestAnimationFrame` 调度 resize，避免延迟

### Requirement: useUpstreamNodes 监听优化

useUpstreamNodes Composable SHALL 移除 deep 监听：

#### Scenario: 依赖追踪
- **WHEN** 监听 flowStore.graphData 变化
- **THEN** 使用显式属性访问而非 deep 监听

---

## REMOVED Requirements

无（仅优化，不删除功能）

---

## 技术实现细节

### 1. LogPanel 重构方案

```
LogPanel.vue (简化)
├── template
│   ├── virtual-scroll-container (当 enableVirtualScroll)
│   │   └── LogItem (for visibleLogs)
│   └── normal-scroll-container (当 !enableVirtualScroll)
│       └── LogItem (for logs)
└── script
    └── LogItem component import

LogItem.vue (新增)
├── props: log, expanded, ...
└── template: 单个日志项渲染
```

### 2. MonacoEditor resize 优化

```typescript
// 优化前
const handleResize = () => {
  clearTimeout(resizeDebounceTimer)
  resizeDebounceTimer = setTimeout(() => resizeEditor(), 100)
}

// 优化后
let resizeRafId: number | null = null
const handleResize = () => {
  if (resizeRafId) cancelAnimationFrame(resizeRafId)
  resizeRafId = requestAnimationFrame(() => {
    resizeEditor()
  })
}
```

### 3. useUpstreamNodes 优化

```typescript
// 优化前
watch(
  [lf, nodeIdValue, () => flowStore.graphData],
  () => { refreshUpstreamNodes() },
  { immediate: true, deep: true }
)

// 优化后 - 使用 computed 触发依赖
const graphDataVersion = computed(() => {
  return flowStore.graphData?.nodes?.length + '-' + flowStore.graphData?.edges?.length
})
watch(
  [lf, nodeIdValue, graphDataVersion],
  () => { refreshUpstreamNodes() },
  { immediate: true }
)
```
