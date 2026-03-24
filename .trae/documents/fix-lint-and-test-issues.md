# 修复 Lint 错误和测试失败

## 问题分析

### 1. Lint 错误 (8个)

| 文件 | 错误 | 修复方案 |
| --- | --- | --- |
| `HeadersEditor.vue` | `HttpHeader` 未使用 | 移除未使用的导入 |
| `useHeadersEditor.ts` | `getPresetHeader`, `lf`, `nodeId` 未使用 | 移除未使用的导入/参数 |
| `useWorkflowExecution.ts` | `loadSnapshotByVersion` 未使用 | 移除未使用的参数 |
| `useWorkflowVersion.ts` | `Workflow` 未使用 | 移除未使用的导入 |
| `ExecutionDetail.vue` | `logs` 未使用 | 移除未使用的导入 |
| `WorkflowEditor.vue` | `shallowRef` 未使用 | 移除未使用的导入 |

### 2. 测试失败 (31个)

#### HeadersEditor.test.ts (17个失败)
- **原因**: `parseHeaders` 函数从组件移到了 `useHeadersEditor.ts` composable
- **修复方案**: 将 `parseHeaders` 暴露在组件上，或更新测试直接测试 composable

#### VariableItemWithSource.test.ts (14个失败)
- **原因**: `handleSelect` 函数在 `VariableItemBase.vue` 中定义，但测试期望在 `VariableItemWithSource` 上访问
- **修复方案**: 在 `VariableItemWithSource.vue` 中暴露 `handleSelect`

---

## 修复步骤

### 第一步: 修复 Lint 错误

1. [ ] 修复 `HeadersEditor.vue` - 移除未使用的 `HttpHeader` 导入
2. [ ] 修复 `useHeadersEditor.ts` - 移除未使用的 `getPresetHeader`, `lf`, `nodeId`
3. [ ] 修复 `useWorkflowExecution.ts` - 移除未使用的 `loadSnapshotByVersion` 参数
4. [ ] 修复 `useWorkflowVersion.ts` - 移除未使用的 `Workflow` 导入
5. [ ] 修复 `ExecutionDetail.vue` - 移除未使用的 `logs` 导入
6. [ ] 修复 `WorkflowEditor.vue` - 移除未使用的 `shallowRef` 导入

### 第二步: 修复测试失败

1. [ ] 修复 `HeadersEditor.test.ts`
   - 在 `HeadersEditor.vue` 中通过 `defineExpose` 暴露 `parseHeaders`
   - 或更新测试直接测试 composable

2. [ ] 修复 `VariableItemWithSource.test.ts`
   - 在 `VariableItemWithSource.vue` 中通过 `defineExpose` 暴露 `handleSelect`

### 第三步: 验证

1. [ ] 运行 `pnpm run lint` 验证所有 lint 错误已修复
2. [ ] 运行 `pnpm run typecheck` 验证类型检查通过
3. [ ] 运行 `pnpm run test` 验证所有测试通过

---

## 文件变更清单

### 需要修改的文件

1. `src/components/http-params/HeadersEditor.vue`
2. `src/components/http-params/useHeadersEditor.ts`
3. `src/composables/useWorkflowExecution.ts`
4. `src/composables/useWorkflowVersion.ts`
5. `src/views/ExecutionDetail.vue`
6. `src/views/WorkflowEditor.vue`
7. `src/components/variables/VariableItemWithSource.vue`

### 需要更新的测试文件

1. `tests/components/HeadersEditor.test.ts`
2. `tests/components/VariableItemWithSource.test.ts`