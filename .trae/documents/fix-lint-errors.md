# 修复代码校验问题计划

## 问题分析

运行 `pnpm lint` 发现 1 个 TypeScript 错误：

```
src/views/WorkflowList.vue:278:21 - error TS18046: 'error' is of type 'unknown'.
278         toast.error(error.message || '创建失败')
```

**原因**: TypeScript 严格模式下，`catch` 块中的 `error` 参数类型为 `unknown`，不能直接访问 `.message` 属性。

## 修复方案

在 `src/views/WorkflowList.vue` 第 277-279 行，使用类型守卫正确处理 error：

```typescript
} catch (error) {
  toast.error(error instanceof Error ? error.message : '创建失败')
}
```

## 实施步骤

1. 修改 `src/views/WorkflowList.vue` 第 278 行，添加 `error instanceof Error` 类型守卫
2. 运行 `pnpm lint` 验证修复结果
