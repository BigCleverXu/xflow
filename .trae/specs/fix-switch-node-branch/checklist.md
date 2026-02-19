# Checklist

## 分支选择逻辑
- [x] switch-logic 节点在流程执行时正确选择输出分支
- [x] matchedIndex >= 0 时选择对应的 _output_{index} 边
- [x] matchedIndex = -1 时选择 _output_default 边
- [x] 无匹配且无默认输出时不执行任何边

## 日志记录
- [x] 分支选择过程有调试日志

## 类型检查
- [x] 类型检查通过
