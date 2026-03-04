# 全局优化节点属性选择器 - 过滤延迟节点

## 需求分析

### 当前状态
- 节点属性选择器通过 `useUpstreamNodes.ts` 中的 `LOGIC_NODE_TYPES` 数组过滤节点
- 当前过滤的节点类型：`condition-node`、`switch-node`
- 延迟节点（`delay-node`）目前会出现在上游节点选择器的选项中

### 目标状态
- 延迟节点不应出现在节点属性选择器的选项中
- 延迟节点应该像逻辑节点一样被过滤，但其上游节点仍应被递归查找

## 实施方案

### 核心修改

#### 1. 修改过滤逻辑（主要修改）

**文件**: `src/composables/useUpstreamNodes.ts`

**位置**: 第45行

**修改内容**:
```typescript
// 修改前
export const LOGIC_NODE_TYPES = ['condition-node', 'switch-node']

// 修改后
export const LOGIC_NODE_TYPES = ['condition-node', 'switch-node', 'delay-node']
```

**说明**: 
- 将 `delay-node` 添加到 `LOGIC_NODE_TYPES` 数组
- 这样延迟节点会被过滤掉，但其上游节点仍会被递归查找
- 这与现有的 condition-node 和 switch-node 的处理逻辑一致

### 影响范围

此修改会影响以下组件中的节点选择功能：

1. **UpstreamNodeSelector.vue** - 上游节点属性选择器
2. **ValueSourceSelector.vue** - 值来源选择器
3. **SwitchRuleEditor.vue** - 开关规则编辑器
4. **ConditionRuleEditor.vue** - 条件规则编辑器

所有这些组件都使用 `useUpstreamNodes` composable，因此会自动继承新的过滤行为。

## 验证步骤

### 1. 代码验证
- 执行 `pnpm run lint` 检查类型错误
- 执行 `pnpm run build` 确保编译成功

### 2. 功能验证
- 启动开发服务器 `pnpm run dev`
- 创建一个工作流，包含：开始节点 → 延迟节点 → HTTP节点
- 在 HTTP 节点的配置中，检查上游节点选择器
- 验证延迟节点不出现在选项中
- 验证开始节点仍然出现在选项中（延迟节点的上游节点）

### 3. 测试验证
- 运行现有测试确保没有破坏现有功能
- 测试文件：`tests/composables/useUpstreamNodes.test.ts`

## 注意事项

1. **命名考虑**: `LOGIC_NODE_TYPES` 这个变量名可能需要重命名为更通用的名称（如 `FILTERED_NODE_TYPES`），但这会增加修改范围。建议保持当前命名，因为这是一个内部实现细节。

2. **向后兼容**: 此修改会改变现有行为，用户将无法在节点属性选择器中引用延迟节点的输出。但延迟节点通常只输出 `ANY` 类型，实际使用场景较少。

3. **文档更新**: 如果项目有相关文档，需要更新节点过滤规则的说明。

## 实施步骤

1. 修改 `src/composables/useUpstreamNodes.ts` 文件
2. 运行 lint 检查
3. 运行构建验证
4. 运行测试验证
5. 手动功能测试（可选）
