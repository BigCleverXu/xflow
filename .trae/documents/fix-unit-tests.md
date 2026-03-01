# 修复单元测试计划

## 问题分析

`PortManagement.test.ts` 中有25个测试失败，根本原因是：

1. 测试文件中创建了 `MockRectNodeModel` 来模拟 `@logicflow/core` 的 `RectNodeModel`
2. 这个 mock 类缺少 `setIsShowAnchor` 方法
3. 当 `BaseNodeModel.initNodeData()` 执行时，调用了 `this.setIsShowAnchor(true)`（BaseNodeModel.ts 第79行）
4. 由于 mock 类没有这个方法，导致 `TypeError: this.setIsShowAnchor is not a function`

## 修复方案

在 `MockRectNodeModel` 类中添加缺失的 `setIsShowAnchor` 方法。

## 实现步骤

### Step 1: 修改测试文件中的 Mock 类

编辑 `/Users/jackxu/Desktop/code/vue/workflow/src/nodes/test/PortManagement.test.ts`

在 `MockRectNodeModel` 类中添加以下方法：

```typescript
setIsShowAnchor(show: boolean) {
  // mock implementation
}
```

具体位置：在 `getTextStyle()` 方法之后，`return` 语句之前添加。

### Step 2: 运行测试验证

执行 `pnpm run test` 确认所有测试通过。

## 预期结果

- 所有342个单元测试通过
- 测试覆盖率保持不变
