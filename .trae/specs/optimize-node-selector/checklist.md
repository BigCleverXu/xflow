# Checklist

## 功能优化
- [x] "整个节点输出"选项已从第一层级移除
- [x] 用户可以直接选择节点获取完整输出
- [x] 嵌套对象的"(对象本身)"选项保持不变
- [x] 逻辑节点（condition-logic、switch-logic）已从选择器中排除
- [x] 其他类型节点正常显示在选择器中

## 测试验证
- [x] `pnpm run lint` 通过，无代码规范错误
- [x] `pnpm run test` 通过，所有单元测试成功
- [x] buildCascaderOptions 相关测试已更新
- [x] 逻辑节点过滤测试已添加
- [x] UpstreamNodeSelector 相关测试已更新
