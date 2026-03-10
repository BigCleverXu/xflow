# Checklist

## 类型定义

- [x] 后端 HTTP 节点执行器中定义了 `AuthParam` 接口，包含 `id`, `key`, `location`, `valueType`, `sourceNodeId`, `sourceFieldPath`, `fixedValue` 字段

## Header位置鉴权参数解析

- [x] 参数解构中包含 `authParams`
- [x] Header 位置的鉴权参数被正确添加到 `resolvedHeaders`
- [x] 固定值 (`valueType: 'fixed'`) 被正确处理
- [x] 动态值 (`valueType: 'node'`) 从 `outputCache` 正确获取

## Query位置鉴权参数解析

- [x] Query 位置的鉴权参数被存储到 `authQueryParams` 对象
- [x] Query 参数被正确附加到 URL 查询字符串
- [x] URL 已包含查询字符串时使用 `&` 连接，否则使用 `?` 开始

## 变量引用解析

- [x] 固定值中的 `{{nodeId.fieldPath}}` 变量引用被正确解析
- [x] 复用了 `resolveVariableReferences` 函数

## 单元测试覆盖

- [x] Header 位置固定值鉴权参数测试通过
- [x] Header 位置动态值鉴权参数测试通过
- [x] Query 位置固定值鉴权参数测试通过
- [x] Query 位置动态值鉴权参数测试通过
- [x] 混合位置鉴权参数测试通过
- [x] 变量引用解析测试通过
- [x] 空数组边界条件测试通过
- [x] undefined 边界条件测试通过
- [x] 动态值来源节点不存在场景测试通过
- [x] 动态值属性路径无效场景测试通过

## 测试覆盖率

- [x] 所有单元测试通过 (62/62)
- [x] 代码覆盖率达标 (语句: 95.27%, 分支: 88%, 函数: 83.33%, 行: 97.56%)
