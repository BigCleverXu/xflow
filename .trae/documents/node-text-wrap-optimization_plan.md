# 节点文本换行优化计划

## 问题描述
条件节点和开关节点渲染的条件文本过长时没有换行，导致显示不完全，影响用户体验。

## 优化目标
1. 为条件节点和开关节点的文本显示添加换行功能
2. 确保长文本能够正确显示，不会溢出节点容器
3. 保持节点的美观性和可读性
4. 验证优化后在不同长度文本下的显示效果

## 优化任务

### [ ] 任务 1: 修改 ConditionNodeView 组件
- **Priority**: P0
- **Depends On**: None
- **Description**:
  - 修改条件节点的文本显示样式，移除 white-space: nowrap
  - 将 overflow: visible 改为 overflow: hidden
  - 调整容器高度和样式，支持多行文本显示
- **Success Criteria**:
  - 条件节点的长文本能够自动换行
  - 文本不会溢出节点容器
  - 节点高度能够根据文本内容自动调整
- **Test Requirements**:
  - `programmatic` TR-1.1: 长文本在条件节点中能够正确换行
  - `human-judgement` TR-1.2: 换行后的文本显示美观，不影响节点整体布局

### [ ] 任务 2: 修改 SwitchNodeView 组件
- **Priority**: P0
- **Depends On**: None
- **Description**:
  - 修改开关节点的文本显示样式，移除 white-space: nowrap
  - 将 overflow: visible 改为 overflow: hidden
  - 调整容器高度和样式，支持多行文本显示
- **Success Criteria**:
  - 开关节点的长文本能够自动换行
  - 文本不会溢出节点容器
  - 节点高度能够根据文本内容自动调整
- **Test Requirements**:
  - `programmatic` TR-2.1: 长文本在开关节点中能够正确换行
  - `human-judgement` TR-2.2: 换行后的文本显示美观，不影响节点整体布局

### [ ] 任务 3: 测试和验证
- **Priority**: P1
- **Depends On**: 任务 1, 任务 2
- **Description**:
  - 测试不同长度的条件文本在节点中的显示效果
  - 验证节点高度是否能够正确调整
  - 确保优化后不会影响其他节点的显示
- **Success Criteria**:
  - 长文本能够正确换行显示
  - 节点高度能够根据文本内容自动调整
  - 其他节点的显示不受影响
- **Test Requirements**:
  - `programmatic` TR-3.1: 长文本在条件节点和开关节点中能够正确换行
  - `human-judgement` TR-3.2: 换行后的文本显示美观，节点布局协调

## 实现策略
1. 修改 nodes/flow/views.ts 文件中的 ConditionNodeView 和 SwitchNodeView 组件
2. 移除 white-space: nowrap 样式，让文本可以换行
3. 将 overflow: visible 改为 overflow: hidden，防止文本溢出
4. 调整容器样式，支持多行文本显示
5. 测试不同长度文本的显示效果

## 预期效果
- 条件节点和开关节点的长文本能够自动换行
- 文本不会溢出节点容器
- 节点高度能够根据文本内容自动调整
- 整体布局美观，不影响用户体验