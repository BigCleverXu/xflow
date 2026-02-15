# Checklist

## 类型定义扩展
- [x] `InputVariable` 接口已扩展 `sourceNodeId` 字段
- [x] `InputVariable` 接口已扩展 `sourceFieldPath` 字段
- [x] `InputVariable` 接口已扩展 `isFixedValue` 字段
- [x] `InputVariable` 接口已扩展 `fixedValue` 字段

## 输入节点变量项组件
- [x] `InputNodeVariableItem.vue` 组件已创建
- [x] 变量名称输入功能正常
- [x] 类型选择功能正常
- [x] 必填状态切换功能正常
- [x] 值来源级联选择功能正常
- [x] 固定值输入功能正常
- [x] 嵌套对象属性支持正常

## InputFieldSelector 重构
- [x] 组件已重构支持变量定义模式
- [x] 添加变量功能正常
- [x] v-model 双向绑定正常工作

## NodeConfig 更新
- [x] 数据绑定已更新
- [x] 配置保存功能正常
- [x] 配置加载功能正常

## 整体验证
- [x] 变量定义与开始节点交互一致
- [x] 级联选择上游节点字段正常
- [x] 选择嵌套对象属性正常
- [x] 固定值输入正常
- [x] 嵌套对象子属性值来源选择正常
- [x] 配置保存后重新打开配置正确恢复
- [x] 构建成功无错误
