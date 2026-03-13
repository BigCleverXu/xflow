# 移除性能监控功能 Spec

## Why
项目需要简化代码库，移除所有与性能监控相关的全局需求。性能监控功能目前分散在前后端多个模块中，包括性能指标收集、性能数据统计、性能分析报告等功能，以及执行日志系统中与性能分类相关的配置。移除这些功能可以减少代码复杂度和维护成本。

## What Changes
- 删除前端性能监控工具类 `src/utils/performanceMonitor.ts`
- 移除前端入口文件中对性能监控的初始化代码
- 移除 `useFlowExecutor` composable 中对性能监控的调用
- 移除 `useFlowAnimation` composable 中的 FPS 监控功能
- 从日志分类类型中移除 `PERFORMANCE` 分类（前端和后端）
- 移除日志存储和组件中与性能分类相关的统计和显示逻辑
- 删除性能基准测试文件
- 移除测试文件中对性能监控的 mock

## Impact
- Affected specs: 日志系统、执行流程、动画系统
- Affected code:
  - `src/utils/performanceMonitor.ts` - 完全删除
  - `src/main.ts` - 移除性能监控初始化
  - `src/composables/useFlowExecutor.ts` - 移除性能监控调用
  - `src/composables/useFlowAnimation.ts` - 移除 FPS 监控
  - `src/types/model/log.d.ts` - 移除 PERFORMANCE 分类
  - `src/types/api/index.ts` - 移除 PERFORMANCE 分类
  - `src/stores/log.ts` - 移除性能分类统计
  - `src/components/LogPanel.vue` - 移除性能分类相关 UI
  - `backend/src/modules/workflow-execution-log/entities/workflow-execution-log.entity.ts` - 移除 PERFORMANCE 枚举值
  - `backend/prisma/schema.prisma` - 移除 PERFORMANCE 枚举值
  - `tests/performance-baseline.test.ts` - 完全删除
  - `tests/nodes/ConditionBranchSelection.test.ts` - 移除性能监控 mock

## REMOVED Requirements

### Requirement: 性能监控工具
**Reason**: 简化代码库，移除不必要的性能监控功能
**Migration**: 无需迁移，该功能仅用于开发调试，不影响核心业务逻辑

### Requirement: 日志性能分类
**Reason**: 与性能监控功能配套的分类标准，随性能监控功能一起移除
**Migration**: 现有日志数据中的 PERFORMANCE 分类将显示为未分类，不影响日志查看功能

### Requirement: FPS 监控
**Reason**: 属于性能监控的一部分，用于监控动画帧率
**Migration**: 动画功能保持正常，仅移除帧率监控

### Requirement: 性能基准测试
**Reason**: 用于性能对比的测试文件，随性能监控功能一起移除
**Migration**: 无需迁移，该测试仅用于开发阶段的性能对比
