# 延迟节点单元测试修复计划

## 问题分析

当前延迟节点仍然存在问题的根本原因：

1. **属性冲突未完全解决**：
   - 用户配置 `timeout: 10, units: "seconds"` 期望延迟10秒
   - 延迟节点执行器读取 `timeout` 作为延迟时间（10秒 = 10000ms）✅
   - 工作流服务读取 `timeout` 作为执行超时（10ms）❌
   - 结果：节点在延迟完成前就被超时机制中断

2. **缺少单元测试**：
   - 当前没有任何针对延迟节点执行器的单元测试
   - 无法验证各种边界情况和配置组合

## 修复方案

### 方案选择：在工作流服务中为延迟节点设置特殊超时逻辑

由于 `timeout` 属性在延迟节点中被用作延迟时间配置（向后兼容），工作流服务需要识别延迟节点并使用更长的默认超时时间。

## 实施步骤

### Step 1: 创建延迟节点执行器单元测试文件

创建 `backend/src/modules/workflow/executors/nodes/delay-node.executor.spec.ts`

测试用例：
1. 使用 `delay` 属性配置延迟时间（毫秒）
2. 使用 `delay` 属性配置延迟时间（秒）
3. 使用 `delay` 属性配置延迟时间（分钟）
4. 向后兼容：使用 `timeout` 属性配置延迟时间（应发出警告）
5. 默认值：无 `delay` 和 `timeout` 时使用1000ms
6. 验证输出数据正确传递
7. 验证日志记录正确

### Step 2: 编写单元测试代码

```typescript
describe('executeDelayNode', () => {
  // 测试用例实现
});
```

### Step 3: 运行测试发现问题

运行 `pnpm test` 验证测试是否通过

### Step 4: 修复工作流服务中的超时逻辑

修改 `workflow.service.ts` 第698行，为延迟节点设置特殊的超时处理：

```typescript
// 对于延迟节点，需要考虑延迟时间来设置执行超时
let timeout = properties.timeout || 30000;
if (nodeType === 'delay-node') {
  const delayValue = properties.delay ?? properties.timeout ?? 1000;
  const units = properties.units || 'milliseconds';
  let delayMs = delayValue;
  if (units === 'seconds') delayMs = delayValue * 1000;
  if (units === 'minutes') delayMs = delayValue * 60000;
  // 执行超时 = 延迟时间 + 额外缓冲时间（如5秒）
  timeout = delayMs + 5000;
}
```

### Step 5: 重新运行测试验证修复

运行 `pnpm test` 确保所有测试通过

### Step 6: 运行 lint 检查

运行 `pnpm lint` 确保代码风格正确

## 预期结果

1. 延迟节点执行器有完整的单元测试覆盖
2. 延迟节点能够正确执行，不会被超时机制中断
3. 向后兼容性得到保证
4. 代码质量通过 lint 检查
