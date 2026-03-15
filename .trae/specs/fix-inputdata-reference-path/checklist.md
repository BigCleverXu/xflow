# Checklist

## HTTP 请求节点
- [x] HTTP请求节点引用上游节点数据时，inputData 记录来源节点名称而非当前节点名称
- [x] bodyParams 引用上游节点时 inputData 正确记录
- [x] headerParams 引用上游节点时 inputData 正确记录
- [x] authParams 引用上游节点时 inputData 正确记录
- [x] queryParams 引用上游节点时 inputData 正确记录
- [x] HTTP请求节点相关测试通过

## 序列化节点
- [x] 序列化节点引用上游节点时 inputData 使用来源节点名称
- [x] 序列化节点相关测试通过

## 反序列化节点
- [x] 反序列化节点引用上游节点时 inputData 使用来源节点名称
- [x] 反序列化节点相关测试通过

## 条件判断节点
- [x] 条件判断节点引用上游节点时 inputData 记录所有来源
- [x] 条件判断节点相关测试通过

## 开关节点
- [x] 开关节点引用上游节点时 inputData 记录所有来源
- [x] 开关节点相关测试通过

## 延迟节点
- [x] 延迟节点如有引用上游节点，inputData 正确记录（延迟节点无引用，无需修复）

## 整体验证
- [x] 所有单元测试通过 (`pnpm run test`) - 762 tests passed
- [x] 代码风格检查通过 (`pnpm run lint`)
