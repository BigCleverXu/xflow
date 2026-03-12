# 工作流列表删除按钮 Tooltip 修复计划

## 问题描述
工作流列表页面的删除按钮没有显示 tooltip，其他按钮（编辑、日志、查看执行信息）的 tooltip 正常显示。

## 问题分析

### 当前代码结构（第148-169行）
```vue
<Tooltip>
  <TooltipTrigger as-child>
    <AlertDialog>
      <AlertDialogTrigger as-child>
        <Button variant="ghost" size="sm" class="h-8 text-primary hover:text-primary hover:bg-primary/10">
          <Trash2 class="h-4 w-4" />
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <!-- 对话框内容 -->
      </AlertDialogContent>
    </AlertDialog>
  </TooltipTrigger>
  <TooltipContent>删除</TooltipContent>
</Tooltip>
```

### 问题原因
`TooltipTrigger` 包裹了 `AlertDialog`，而 `AlertDialog` 内部又使用了 `AlertDialogTrigger as-child`。这种嵌套结构导致：
1. `AlertDialogTrigger` 会拦截点击事件
2. `TooltipTrigger` 无法正确触发 tooltip 的显示
3. 事件冒泡和组件状态管理产生冲突

## 修复方案

将 `Tooltip` 和 `AlertDialog` 的嵌套关系改为并列关系，使用独立的 `TooltipProvider` 包裹 `Tooltip`。

### 修改后的代码结构
```vue
<TooltipProvider>
  <Tooltip>
    <TooltipTrigger as-child>
      <Button variant="ghost" size="sm" class="h-8 text-primary hover:text-primary hover:bg-primary/10" @click="showDeleteDialog(workflow)">
        <Trash2 class="h-4 w-4" />
      </Button>
    </TooltipTrigger>
    <TooltipContent>删除</TooltipContent>
  </Tooltip>
</TooltipProvider>

<!-- 独立的 AlertDialog，不嵌套在 Tooltip 中 -->
<AlertDialog v-model:open="deleteDialogOpen">
  <AlertDialogContent>
    <!-- 对话框内容 -->
  </AlertDialogContent>
</AlertDialog>
```

## 实施步骤

1. **添加状态变量**
   - 添加 `deleteDialogOpen` 控制对话框显示
   - 添加 `workflowToDelete` 存储待删除的工作流

2. **修改删除按钮代码**
   - 将 `AlertDialog` 移出 `TooltipTrigger`
   - 按钮点击事件改为调用 `showDeleteDialog` 方法

3. **添加对话框组件**
   - 在工作流列表表格外部添加独立的 `AlertDialog`
   - 使用 `v-model:open` 绑定控制显示

4. **添加方法**
   - `showDeleteDialog(workflow)`：打开删除对话框
   - 修改 `handleDelete` 方法，关闭对话框后执行删除

## 文件修改位置
- 文件：`src/views/WorkflowList.vue`
- 修改范围：第122-171行（操作按钮区域）

## 验证步骤
1. 启动开发服务器
2. 进入工作流列表页面
3. 鼠标悬停在删除按钮上，验证 tooltip "删除" 是否显示
4. 点击删除按钮，验证确认对话框是否正常弹出
5. 确认删除后，验证工作流是否被成功删除
