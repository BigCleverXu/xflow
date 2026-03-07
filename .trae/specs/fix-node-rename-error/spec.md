# 修复节点配置保存时 rename 方法不存在问题

## Why
在 `WorkflowEditor.vue` 中，节点配置保存时调用了 `lfInstance.value.rename()` 方法，但 LogicFlow 实例上不存在 `rename` 方法，导致报错 `lfInstance.value.rename is not a function`。

## What Changes
- 将 `WorkflowEditor.vue` 中的 `lfInstance.value.rename()` 替换为正确的 `lfInstance.value.updateText()` 方法

## Impact
- Affected code: [WorkflowEditor.vue](file:///Users/jackxu/Desktop/code/vue/workflow/src/views/WorkflowEditor.vue#L224)

## ADDED Requirements

### Requirement: 节点配置保存功能
系统 SHALL 在保存节点配置时正确更新节点文本。

#### Scenario: 用户修改节点名称并保存
- **WHEN** 用户在节点配置面板中修改节点名称并点击保存
- **THEN** 节点的文本应正确更新到画布上
- **AND** 不应出现 `rename is not a function` 错误

## Root Cause Analysis

### 问题根源
在 [WorkflowEditor.vue:224](file:///Users/jackxu/Desktop/code/vue/workflow/src/views/WorkflowEditor.vue#L224) 中使用了错误的方法：

```typescript
lfInstance.value.rename(node.id, node.text?.value || node.id)
```

### 正确的 API
LogicFlow 提供的正确方法是 `updateText()`，已在 [useNodeConfig.ts:215](file:///Users/jackxu/Desktop/code/vue/workflow/src/composables/useNodeConfig.ts#L215) 中正确使用：

```typescript
lf.value.updateText(node.value.id, nodeName.value.trim())
```

### API 签名
```typescript
updateText(id: string, text: string): void
```
