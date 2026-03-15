# Checklist

## 功能验证
- [x] 嵌套属性路径显示正确（如 "开始.a.c" 而非 "开始.a.a.c"）
- [x] 直接属性路径显示正确（如 "开始.a"）
- [x] 多层嵌套属性路径显示正确（如 "开始.a.b.c"）
- [x] 选择节点本身（无属性路径）功能正常

## 代码质量
- [x] TypeScript 类型检查通过 (`pnpm run typecheck`)
- [x] ESLint 检查通过 (`pnpm run lint`)
