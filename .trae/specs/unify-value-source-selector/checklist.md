# Checklist

## 组件实现验证

- [x] ValueSourceSelector 组件已创建并实现所有 Props 和 Events
- [x] 图标切换按钮正确显示 Link 和 Edit 图标
- [x] 固定值模式显示蓝色背景、蓝色边框、Edit 图标
- [x] 节点属性模式显示透明背景、默认边框、Link 图标
- [x] 已选择值时显示蓝色边框和浅蓝背景
- [x] 数据类型标签正确显示并使用对应颜色
- [x] 清空选择功能正常工作
- [x] 组件支持禁用状态

## BodyParamsEditor 重构验证

- [x] 已使用 ValueSourceSelector 组件替换原有选择器
- [x] 参数添加功能正常
- [x] 参数删除功能正常
- [x] 参数编辑功能正常
- [x] 固定值输入功能正常
- [x] 节点属性选择功能正常
- [x] 参数名重复验证正常
- [x] 值来源验证正常

## HeadersEditor 重构验证

- [x] 已使用 ValueSourceSelector 组件替换原有选择器
- [x] 预设请求头选择功能正常
- [x] 自定义请求头输入功能正常
- [x] 固定值输入功能正常
- [x] 节点属性选择功能正常
- [x] 请求头删除功能正常
- [x] 键名重复验证正常

## InputNodeVariableItem 重构验证

- [x] 已添加图标切换按钮
- [x] 已移除 Popover 中的"固定值"选项
- [x] 固定值输入功能正常
- [x] 节点属性选择功能正常
- [x] 变量类型选择功能正常
- [x] 必填/可选切换功能正常
- [x] 子属性添加功能正常

## ConditionRuleEditor 重构验证

- [x] 已移除 targetType 的 Select 下拉框
- [x] 已使用 ValueSourceSelector 组件
- [x] 条件规则添加功能正常
- [x] 条件规则删除功能正常
- [x] 源属性选择功能正常
- [x] 目标值选择功能正常（固定值和节点属性）
- [x] 逻辑关系配置功能正常

## SwitchRuleEditor 重构验证

- [x] 已使用 ValueSourceSelector 组件
- [x] 开关规则添加功能正常
- [x] 开关规则删除功能正常
- [x] 源属性选择功能正常
- [x] 目标值选择功能正常
- [x] 条件组功能正常

## 单元测试验证

- [x] ValueSourceSelector 组件单元测试通过
- [x] 图标切换功能测试通过
- [x] 固定值输入功能测试通过
- [x] 节点属性选择功能测试通过
- [x] 清空选择功能测试通过
- [x] BodyParamsEditor 单元测试通过
- [x] HeadersEditor 单元测试通过
- [x] InputNodeVariableItem 单元测试通过
- [x] ConditionRuleEditor 单元测试通过
- [x] SwitchRuleEditor 单元测试通过

## 集成测试验证

- [x] HTTP 请求节点请求体参数配置完整流程测试通过
- [x] HTTP 请求节点请求头配置完整流程测试通过
- [x] 输入变量配置完整流程测试通过
- [x] 条件规则配置完整流程测试通过
- [x] 开关规则配置完整流程测试通过
- [x] 所有场景下的交互一致性验证通过
- [x] 无原有功能回归问题
