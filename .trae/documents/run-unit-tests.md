# 跑通所有单元测试计划

## 问题分析

当前测试失败原因：
- `BodyParamsEditor.vue` 使用了 `FormMessage` 组件
- `FormMessage` 组件依赖 `FormField` 上下文（通过 `injectFormField` 注入）
- 测试中组件被独立挂载，没有 `FormField` 包裹，导致注入失败

错误信息：
```
Error: Injection `Symbol(FormFieldContext)` not found. Component must be used within `FormField`
```

## 解决方案

修改 `BodyParamsEditor.vue`，将 `FormMessage` 组件替换为简单的错误提示元素，因为该组件不需要完整的 Form 表单上下文。

## 实施步骤

### 步骤 1: 修复 BodyParamsEditor.vue ✅
- 将 `<FormMessage>` 组件替换为简单的 `<p>` 元素
- 保持相同的错误提示样式

### 步骤 2: 运行测试验证 ✅
- 运行 `pnpm run test:run` 确认所有测试通过

## 结果

所有 564 个测试全部通过！

```
 Test Files  25 passed (25)
      Tests  564 passed (564)
   Duration  12.38s
```
