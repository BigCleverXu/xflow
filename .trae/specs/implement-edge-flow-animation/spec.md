# 工作流连接线流动动画效果 Spec

## Why
当前工作流执行时，连接线动画效果不够明显，用户难以直观感知工作流的执行方向和当前进度位置。需要实现更清晰的流动动画效果，提升用户体验。

## What Changes
- 增强连接线动画效果，实现流动虚线动画
- 优化动画性能，确保60fps流畅度
- 完善API轮询机制和异常处理
- 添加动画配置选项

## Impact
- Affected specs: 工作流执行可视化
- Affected code:
  - `src/composables/useFlowAnimation.ts` - 动画核心逻辑
  - `src/composables/useFlowExecutor.ts` - 执行器集成
  - `src/config/ui.ts` - 动画配置
  - `src/config/colors.ts` - 动画颜色配置
  - `src/styles/main.css` - CSS动画样式

## ADDED Requirements

### Requirement: 流动动画效果
系统 SHALL 为工作流执行中的连接线提供流动动画效果。

#### Scenario: 节点执行时连接线动画
- **WHEN** 工作流执行到某个节点
- **THEN** 该节点与前一个执行节点之间的连接线应显示流动动画效果
- **AND** 动画应清晰展示执行方向（从源节点到目标节点）

#### Scenario: 动画视觉效果
- **WHEN** 连接线动画激活时
- **THEN** 应使用虚线流动效果
- **AND** 动画颜色应与主题色一致
- **AND** 动画速度应适中，便于用户观察

### Requirement: API进度监听
系统 SHALL 实时监听API返回的执行进度变化。

#### Scenario: 轮询进度API
- **WHEN** 工作流开始执行
- **THEN** 系统应定期调用 `/api/workflow-execution/{id}/progress` 获取进度
- **AND** 轮询间隔应可配置（默认1000ms）

#### Scenario: 节点变更处理
- **WHEN** API返回的当前执行节点发生变化
- **THEN** 系统应立即停止前一节点连接线的动画
- **AND** 启动当前节点连接线的动画

### Requirement: 异常处理
系统 SHALL 正确处理API请求失败或超时情况。

#### Scenario: API请求失败
- **WHEN** API请求失败
- **THEN** 系统应保持当前动画状态不变
- **AND** 在下一个轮询周期重试
- **AND** 记录错误日志

#### Scenario: 执行超时
- **WHEN** 工作流执行超过最大时间限制
- **THEN** 系统应停止执行并取消动画
- **AND** 显示超时错误信息

### Requirement: 性能要求
系统 SHALL 确保动画在主流浏览器中保持60fps流畅度。

#### Scenario: 动画帧率
- **WHEN** 动画运行时
- **THEN** 帧率应保持在60fps以上
- **AND** 不应影响界面其他元素的交互性能

#### Scenario: 内存管理
- **WHEN** 动画停止或组件卸载
- **THEN** 应清理所有动画资源
- **AND** 不应造成内存泄漏

## MODIFIED Requirements

### Requirement: 动画配置
系统 SHALL 提供可配置的动画参数。

现有配置扩展：
- `ANIMATION.EDGE_FLOW_DURATION` - 流动动画周期时长
- `ANIMATION.EDGE_FLOW_COLOR` - 流动动画颜色
- `ANIMATION.EDGE_FLOW_DASH_SIZE` - 虚线尺寸
