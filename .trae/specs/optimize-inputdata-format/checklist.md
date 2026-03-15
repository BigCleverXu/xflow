# Checklist

## HTTP 请求节点
- [x] bodyParams 引用上游节点时 inputData 格式为 `{来源节点名称}.{字段路径}`
- [x] headerParams 引用上游节点时 inputData 格式为 `{来源节点名称}.{字段路径}`
- [x] authParams 引用上游节点时 inputData 格式为 `{来源节点名称}.{字段路径}`
- [x] queryParams 引用上游节点时 inputData 格式为 `{来源节点名称}.{字段路径}`
- [x] URL 变量引用时 inputData 格式为 `{来源节点名称}.{字段路径}`
- [x] 多个参数引用同一节点属性时正确去重

## 反序列化节点
- [x] 有字段路径时 inputData 格式为 `{来源节点名称}.{字段路径}`
- [x] 无字段路径时 inputData 格式为 `{来源节点名称}`

## 整体验证
- [x] 所有单元测试通过 (`pnpm run test`) - 762 tests passed
- [x] 代码风格检查通过 (`pnpm run lint`)
