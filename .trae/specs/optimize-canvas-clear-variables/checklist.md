# Checklist

- [x] createClearedFlowData 函数正确重置 start-node 的 inputVariables 为空数组
- [x] createClearedFlowData 函数正确重置 end-node 的 outputVariables 为空数组
- [x] createClearedFlowData 函数重置 start/end 节点的 data 属性为空字符串
- [x] 单元测试：清空后变量定义被正确移除
- [x] 单元测试：连续多次清空操作稳定性
- [x] 单元测试：清空后新建节点变量功能正常恢复
- [x] lint 检查通过
- [x] typecheck 检查通过
- [x] 现有功能模块兼容性验证通过
