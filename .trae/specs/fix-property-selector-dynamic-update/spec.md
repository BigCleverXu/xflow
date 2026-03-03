# 修复节点连接后属性选择框动态更新问题 Spec

## Why
节点配置弹窗打开时，如果节点未连接，属性选择框显示为空。当用户执行节点连接操作后，属性选择框应该动态更新并显示上游节点的属性，但当前实现中属性选择框保持空值状态，未实现动态数据加载与显示更新。

## What Changes
- 修改 `useUpstreamNodes` composable，使其能够响应图数据变化
- 在节点连接/断开时，自动刷新上游节点列表
- 确保属性选择框能够实时反映节点连接状态

## Impact
- Affected specs: 无
- Affected code:
  - `src/composables/useUpstreamNodes.ts` - 核心修改
  - `src/components/ValueSourceSelector.vue` - 受益组件
  - `src/components/OutputVariableItem.vue` - 受益组件
  - `src/components/ConditionRuleEditor.vue` - 受益组件
  - `src/components/SwitchRuleEditor.vue` - 受益组件

---

## ADDED Requirements

### Requirement: 上游节点列表动态响应图数据变化

#### 背景
当前 `useUpstreamNodes` composable 只监听 `lf` 实例和 `nodeId` 的变化：
```ts
watch(
  [lf, nodeIdValue],
  () => {
    refreshUpstreamNodes()
  },
  { immediate: true, deep: true }
)
```

这导致以下场景无法正常工作：
1. 用户打开节点配置弹窗（节点未连接）
2. 属性选择框显示为空（正常）
3. 用户连接该节点到上游节点
4. 属性选择框仍然显示为空（**问题**）

#### 问题定位
- `useUpstreamNodes` 未监听图数据（edges）的变化
- 节点连接操作触发 `edge:add` 事件，更新了 `flowStore.graphData`
- 但 `useUpstreamNodes` 无法感知这一变化，导致上游节点列表未刷新

#### 期望行为
1. **WHEN** 用户打开节点配置弹窗
2. **AND** 节点未连接任何上游节点
3. **THEN** 属性选择框显示为空（占位符）
4. **WHEN** 用户连接该节点到上游节点
5. **THEN** 属性选择框应该立即显示上游节点的属性列表
6. **AND** 用户可以选择上游节点的属性

#### Scenario: 节点连接后属性选择框动态更新
- **GIVEN** 用户打开了节点配置弹窗
- **AND** 该节点当前未连接任何上游节点
- **WHEN** 用户通过拖拽连接该节点到上游节点
- **THEN** 属性选择框应该自动刷新
- **AND** 显示上游节点的可用属性

#### Scenario: 节点断开连接后属性选择框清空
- **GIVEN** 用户打开了节点配置弹窗
- **AND** 该节点已连接上游节点
- **WHEN** 用户删除连接线
- **THEN** 属性选择框应该自动刷新
- **AND** 显示为空（或占位符）

---

## MODIFIED Requirements

### Requirement: useUpstreamNodes 监听图数据变化

修改 `useUpstreamNodes` 函数，增加对 `flowStore.graphData` 的监听：

```ts
import { useFlowStore } from '@/stores/flow'

export function useUpstreamNodes(lf: Ref<any>, nodeId: Ref<string | undefined> | string) {
  const flowStore = useFlowStore()
  const upstreamNodes = ref<UpstreamNode[]>([])
  const nodeIdValue = typeof nodeId === 'string' ? ref(nodeId) : nodeId

  // ... 现有代码 ...

  watch(
    [lf, nodeIdValue, () => flowStore.graphData],
    () => {
      refreshUpstreamNodes()
    },
    { immediate: true, deep: true }
  )

  return {
    upstreamNodes,
    refreshUpstreamNodes,
    getAllUpstreamNodes,
    buildCascaderOptions: () => buildCascaderOptions(upstreamNodes.value)
  }
}
```

---

## REMOVED Requirements

无移除的需求。

---

## 技术方案

### 方案：监听 flowStore.graphData 变化

**优点：**
- 实现简单，只需添加一个监听源
- 响应式更新，无需手动触发
- 与现有架构一致

**实现步骤：**
1. 在 `useUpstreamNodes` 中导入 `useFlowStore`
2. 在 watch 的依赖数组中添加 `() => flowStore.graphData`
3. 当图数据变化时，自动重新计算上游节点列表

**关键代码修改：**

```ts
// src/composables/useUpstreamNodes.ts

import { ref, watch, type Ref } from 'vue'
import type { InputVariable, OutputProperty } from '@/types/model/node'
import { DataType } from '@/types/model/node'
import { useFlowStore } from '@/stores/flow'  // 新增导入

// ... 其他代码 ...

export function useUpstreamNodes(lf: Ref<any>, nodeId: Ref<string | undefined> | string) {
  const flowStore = useFlowStore()  // 新增
  const upstreamNodes = ref<UpstreamNode[]>([])

  const nodeIdValue = typeof nodeId === 'string' ? ref(nodeId) : nodeId

  // ... getAllUpstreamNodes 和 refreshUpstreamNodes 函数保持不变 ...

  watch(
    [lf, nodeIdValue, () => flowStore.graphData],  // 添加 graphData 监听
    () => {
      refreshUpstreamNodes()
    },
    { immediate: true, deep: true }
  )

  return {
    upstreamNodes,
    refreshUpstreamNodes,
    getAllUpstreamNodes,
    buildCascaderOptions: () => buildCascaderOptions(upstreamNodes.value)
  }
}
```

---

## 风险评估

| 风险项 | 等级 | 说明 |
|--------|------|------|
| 性能影响 | 低 | graphData 已在 flowStore 中管理，监听开销小 |
| 功能回归 | 低 | 仅增加监听源，不改变现有逻辑 |
| 测试覆盖 | 中 | 需要添加节点连接场景的测试用例 |

---

## 验证方法

1. **手动测试：**
   - 打开节点配置弹窗（节点未连接）
   - 连接该节点到上游节点
   - 验证属性选择框显示上游节点属性
   - 删除连接线
   - 验证属性选择框清空

2. **单元测试：**
   - 测试 `useUpstreamNodes` 在图数据变化时的响应
   - 测试节点连接/断开场景

3. **集成测试：**
   - 测试 `ValueSourceSelector` 组件的动态更新
   - 测试 `OutputVariableItem` 组件的动态更新
