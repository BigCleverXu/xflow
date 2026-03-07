# 修复工作流列表 SelectItem 空值问题

## 问题分析

在 `WorkflowList.vue` 文件第 16 行，使用了空字符串作为 SelectItem 的 value：

```vue
<SelectItem value="">全部状态</SelectItem>
```

这违反了 shadcn-vue 的 Select 组件规则。错误信息明确指出：
> A <SelectItem /> must have a value prop that is not an empty string. This is because the Select value can be set to an empty string to clear the selection and show the placeholder.

## 解决方案

将空字符串 `""` 替换为有意义的值 `"all"`，并同步更新相关代码：

### 修改步骤

1. **修改 SelectItem 的 value**（第 16 行）
   - 将 `value=""` 改为 `value="all"`

2. **修改 filterStatus 的类型和初始值**（第 155 行）
   - 将 `ref<WorkflowStatus | ''>('')` 改为 `ref<WorkflowStatus | 'all'>('all')`

3. **修改 fetchWorkflows 中的过滤逻辑**（第 208 行）
   - 将 `status: filterStatus.value || undefined` 改为 `status: filterStatus.value === 'all' ? undefined : filterStatus.value`

## 影响范围

- 文件：`/Users/jackxu/Desktop/code/vue/workflow/src/views/WorkflowList.vue`
- 影响功能：工作流列表页面的状态筛选功能
