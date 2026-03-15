# Checklist

## 功能验证
- [x] 反序列化节点只显示一个"输出类型"标题
- [x] 反序列化节点的输入数据选择器只显示字符串类型的上游属性
- [x] 其他节点类型的值来源选择器不受影响（向后兼容）

## 代码质量
- [x] TypeScript 类型检查通过 (`pnpm run typecheck`)
- [x] ESLint 检查通过 (`pnpm run lint`)
- [x] 组件 props 有正确的类型定义和默认值

## UI 验证
- [x] OutputTypeEditor 在 `showTitle: false` 时不显示标题区域
- [x] ValueSourceSelector 正确过滤非允许类型的选项
- [x] 当没有符合条件的选项时，选择器显示空状态
