# Checklist

## 数据类型定义
- [x] DataType 枚举包含 FILE 类型
- [x] InputVariable 接口定义完整，包含 id、name、type、required、children 字段

## 开始节点模型
- [x] StartNodeModel 的默认属性包含 inputVariables 数组
- [x] 开始节点不再使用原有的 data 字段

## 输入变量管理功能
- [x] 点击"添加变量"按钮可创建新变量项
- [x] 每个变量项包含名称输入框
- [x] 每个变量项包含类型选择下拉菜单
- [x] 类型选择支持 String、Number、Array、Object、File 五种类型
- [x] 新建变量默认类型为 String
- [x] 每个变量项包含必填复选框
- [x] 勾选必填后显示红色星号标识
- [x] 每个变量项包含删除按钮，点击可移除变量

## 对象类型层级结构
- [x] Object 类型变量显示子属性配置区域
- [x] 可为 Object 类型添加子属性
- [x] 子属性支持相同的类型选择（String、Number、Array、Object、File）
- [x] 子属性支持必填设置
- [x] 子属性可删除
- [x] Object 类型的子属性可继续嵌套 Object 类型
- [x] 子属性使用缩进显示层级关系

## 节点配置面板集成
- [x] 开始节点配置面板显示输入变量编辑器
- [x] 保存时正确存储 inputVariables 数据
- [x] 重新打开配置面板时正确加载已保存的变量配置

## UI 规范
- [x] 样式与现有 UI 设计规范一致
- [x] 操作流程直观，用户体验流畅
