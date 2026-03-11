# 执行日志表格滚动优化计划

## 问题分析

当前 `ExecutionDetail.vue` 页面中，执行日志表格存在两种渲染模式：

1. **虚拟滚动模式**（日志 > 100条）：容器设置了 `h-[500px] overflow-auto`，可以正常滚动
2. **普通表格模式**（日志 ≤ 100条）：没有设置最大高度，表格随内容增长，**无法滚动**

**问题场景**：当日志数量在100条以下但仍然较多时（如50-99条），普通表格会撑开整个页面，无法独立滚动。

## 解决方案

为普通表格模式添加固定高度容器和滚动功能，与虚拟滚动模式保持一致的视觉体验。

### 具体修改

**文件**: `src/views/ExecutionDetail.vue`

**修改位置**: 第296-331行（普通表格模式的 `<template v-else>` 部分）

**修改内容**:
1. 在 `<Table>` 外层添加一个 `div` 容器
2. 设置容器样式：`class="max-h-[500px] overflow-auto"`
3. 为 `TableHeader` 添加 `sticky top-0 bg-background z-10` 样式，使表头固定

### 修改前后对比

**修改前**:
```vue
<template v-else>
  <Table>
    <TableHeader>
      ...
    </TableHeader>
    <TableBody>
      ...
    </TableBody>
  </Table>
</template>
```

**修改后**:
```vue
<template v-else>
  <div class="max-h-[500px] overflow-auto">
    <Table>
      <TableHeader class="sticky top-0 bg-background z-10">
        ...
      </TableHeader>
      <TableBody>
        ...
      </TableBody>
    </Table>
  </div>
</template>
```

## 优点

1. **保持原有样式**：不改变任何颜色、字体、间距等视觉样式
2. **体验一致**：普通表格与虚拟滚动表格高度一致（都是500px）
3. **表头固定**：滚动时表头始终可见，方便查看列名
4. **最小改动**：只添加必要的容器和样式类
