# 序列化节点输出类型修复检查清单

## 输出类型显示
- [x] 序列化节点 `outputDataType` 为 `DataType.OBJECT`
- [x] `outputProperties` 中 `outputData` 类型为 `DataType.STRING`
- [x] 属性选择器顶级显示为 Object 类型
- [x] 属性选择器子属性显示为 String 类型

## 代码质量
- [x] `pnpm run lint` 检查通过
- [x] `pnpm run typecheck` 检查通过
- [x] `pnpm run test` 测试通过（538个测试）
