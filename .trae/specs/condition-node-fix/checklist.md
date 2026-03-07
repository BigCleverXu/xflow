# Checklist
- [x] executeConditionNode 正确读取 conditionRules 属性
- [x] evaluateRule 支持 sourceFieldPath、fixedValue、targetType、sourceNodeId 属性
- [x] 条件节点执行时能从 outputCache 获取引用节点的数据
- [x] 支持运算符 ==、!=、>、<、>=、<=、contains 等
- [x] 当条件满足时返回 {result: true}，不满足时返回 {result: false}
