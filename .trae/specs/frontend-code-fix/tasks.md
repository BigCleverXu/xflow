# Tasks

## 已完成任务

### 性能优化 (5项)
- [x] Task 2.1.1: JSON.stringify 比较替换 - InputVariablesEditor, OutputPropertiesEditor
- [x] Task 2.1.2: stats computed O(n) 优化 - stores/log.ts
- [x] Task 2.2.1: watchEffect 替换为 watch - useNodeLibrary.ts
- [x] Task 2.2.2: shallowRef 优化 - pagination, confirmDialogConfig
- [x] Task 2.3.1: 不必要数组克隆移除

### HTTP-Params 组件重构 (4项)
- [x] Task 1.5.1: 创建 useParamsEditor composable
- [x] Task 1.5.2: 重构 BodyParamsEditor.vue
- [x] Task 1.5.3: 重构 AuthParamsEditor.vue
- [x] Task 1.5.4: 重构 HeadersEditor.vue

### Rules 组件重构 (3项)
- [x] Task 1.6.1: 创建 useRuleEditorCommon composable
- [x] Task 1.6.2: 重构 ConditionRuleEditor.vue
- [x] Task 1.6.3: 重构 SwitchRuleEditor.vue

### 复杂度优化 (3项)
- [x] Task 3.4.1: NodeConfig 白名单模式
- [x] Task 3.3.1: VariableItemBase provide/inject
- [x] Task 1.4.3: VariableItemBase inject 配置

### Utils 目录优化 (1项)
- [x] Task 1.1.3: getTypeStyle 和 getTypeColor 合并

### 新增 Composables (3项)
- [x] Task: 创建 useParamsEditor.ts
- [x] Task: 创建 useRuleEditorCommon.ts
- [x] Task: 创建 useVariableList.ts

### 新增 Store (1项)
- [x] Task: 创建 stores/nodeContext.ts

## 待完成任务

### Utils 目录优化 (2项)
- [ ] Task 1.1.1: TYPE_LABELS 合并 (用途不同，暂不合并)
- [ ] Task 1.1.2: generateNodeId 和 generateId 统一 (用途不同，暂不合并)

### 组件合并 (1项)
- [ ] Task 1.4.1: VariableItemWithSource 与 VariableItemBase 合并 (相似度95%，需用户确认)

### 超大组件拆分 (8项)
- [ ] Task 3.1.1: WorkflowEditor.vue (684行)
- [ ] Task 3.1.2: MonacoEditor.vue (649行)
- [ ] Task 3.1.3: SwitchRuleEditor.vue (644行)
- [ ] Task 3.1.4: HeadersEditor.vue (611行)
- [ ] Task 3.1.6: ExecutionDetail.vue (544行)
- [ ] Task 3.1.7: LogPanel.vue (543行)
- [ ] Task 3.1.8: WorkflowList.vue (487行)
- [ ] Task 3.1.10: ExecutionList.vue (438行)

### VueUse 替代 (2项)
- [ ] Task 1.3.3: useEventListener 替换 (无使用，无需替换)
- [ ] Task 1.3.4: useClipboard 替换 (无使用，无需替换)

## 完成统计

| 类别 | 已完成 | 待完成 |
| --- | --- | --- |
| 性能优化 | 5 | 0 |
| HTTP-Params 重构 | 4 | 0 |
| Rules 重构 | 3 | 0 |
| 复杂度优化 | 3 | 0 |
| Utils 优化 | 1 | 2 |
| 新增 Composables | 3 | 0 |
| 新增 Store | 1 | 0 |
| 组件合并 | 0 | 1 |
| 超大组件拆分 | 0 | 8 |
| VueUse 替代 | 0 | 2 |
| **总计** | **20** | **13** |