# Checklist

## 并行节点依赖检查修复
- [x] `checkNodeDependencies` 函数已修改，统一使用 `every` 逻辑
- [x] `end-node` 的特殊 `some` 处理已移除
- [x] `delay-node` 的特殊 `some` 处理已移除

## 单元测试
- [x] 并行节点依赖测试用例已添加
- [x] 延迟节点多前驱场景测试通过
- [x] 结束节点多前驱场景测试通过

## 验证
- [x] `pnpm run lint` 通过
- [x] `pnpm run typecheck` 通过
- [x] `pnpm run test` 通过 (922 tests passed)
