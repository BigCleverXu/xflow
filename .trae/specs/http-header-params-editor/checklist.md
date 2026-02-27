# Checklist

- [x] HeaderParamMapping类型已正确扩展，包含valueType、sourceNodeId、sourceFieldPath、fixedValue字段
- [x] HeaderParamsEditor组件已创建并正确渲染表格
- [x] HeaderParamsEditor支持添加和删除参数行
- [x] HeaderParamsEditor支持Key列手动输入
- [x] HeaderParamsEditor支持Value列模式切换（节点属性/固定值）
- [x] HeaderParamsEditor正确显示上游节点属性列表供选择
- [x] HeaderParamsEditor在固定值模式下显示输入框
- [x] HeaderParamsEditor实现Key重复验证
- [x] HeaderParamsEditor实现必填验证（Key不能为空）
- [x] HeaderParamsEditor组件已在NodeConfig中注册
- [x] nodeConfigSchemas已添加header-params-editor类型配置
- [x] HTTP请求执行器支持解析headerParams并添加到请求头中
- [x] HTTP请求执行器正确处理节点属性模式（从上游节点获取值）
- [x] HTTP请求执行器正确处理固定值模式（使用fixedValue）
- [x] 后向兼容性：旧的headers字段（textarea）仍能正常工作
- [x] UI设计响应式，适配不同屏幕尺寸
- [x] 错误处理：无效的属性路径或数据类型能正确处理
