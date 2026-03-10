# 移除"已发布版本无法编辑"提示语的实施计划

## 背景
用户要求从系统中彻底移除"当前版本（xx）已发布，无法编辑。如需修改，请点击右上角'复制版本'按钮创建新草稿。"这条提示语及其相关属性配置。

## 分析结果

### 目标提示语位置
- **文件**: [WorkflowEditor.vue](file:///d:/self/test-node-red/src/views/WorkflowEditor.vue#L543-L546)
- **代码位置**: 第543-546行

```vue
<Alert v-if="isReadOnly" class="mx-4 mt-4 mb-2" variant="warning">
  <AlertCircle class="h-4 w-4" />
  <AlertDescription> 当前版本（v{{ currentVersion?.versionNumber }}）已发布，无法编辑。如需修改，请点击右上角"复制版本"按钮创建新草稿。 </AlertDescription>
</Alert>
```

### 相关依赖分析

| 项目 | 位置 | 是否需要删除 | 说明 |
|------|------|--------------|------|
| `AlertCircle` 图标导入 | 第6行 | ✅ 需删除 | 仅用于此提示语 |
| `Alert` 组件导入 | 第10行 | ❌ 保留 | 其他地方可能使用 |
| `AlertDescription` 组件导入 | 第10行 | ❌ 保留 | 其他地方可能使用 |
| `isReadOnly` 计算属性 | 第88-90行 | ❌ 保留 | 用于禁用保存按钮、FlowEditor、NodeConfig |
| `canCopyVersion` 计算属性 | 第96-98行 | ❌ 保留 | 用于控制"复制版本"按钮显示 |
| "复制版本"按钮 | 第526-530行 | ❌ 保留 | 独立功能，不应删除 |

### 测试文件影响
- **文件**: [WorkflowEditor.test.ts](file:///d:/self/test-node-red/tests/views/WorkflowEditor.test.ts#L585-L645)
- **影响测试**: 第585-645行 "已发布工作流应显示只读提示信息" 测试用例
- **操作**: 删除该测试用例，更新相关断言

## 实施步骤

### 步骤1: 删除提示语组件代码
删除 `WorkflowEditor.vue` 中的 Alert 组件块（第543-546行）

### 步骤2: 删除未使用的图标导入
从 `lucide-vue-next` 导入中移除 `AlertCircle`（第6行）

### 步骤3: 更新测试文件
- 删除测试用例 "已发布工作流应显示只读提示信息"（第585-645行）
- 保留 "已发布工作流应显示'复制版本'按钮" 测试用例

### 步骤4: 验证测试
运行测试确保所有功能正常工作

## 风险评估

| 风险 | 级别 | 缓解措施 |
|------|------|----------|
| 删除提示语后用户不知道如何编辑已发布版本 | 低 | "复制版本"按钮仍然保留，用户可通过该按钮创建新草稿 |
| 测试失败 | 低 | 更新测试用例以匹配新行为 |

## 验收标准
1. ✅ 提示语文本完全从界面移除
2. ✅ AlertCircle 图标导入已删除
3. ✅ isReadOnly 功能仍然正常工作（保存按钮禁用、FlowEditor禁用）
4. ✅ "复制版本"按钮仍然可用
5. ✅ 所有测试通过
