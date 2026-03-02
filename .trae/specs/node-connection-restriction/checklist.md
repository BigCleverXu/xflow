# Checklist

- [x] 节点锚点方向验证逻辑已实现
  - [x] validateAnchorType 函数正确判断 source 和 target 锚点类型兼容性
  - [x] 仅允许 output → input 的连接方向
  - [x] 错误消息正确提示连接方向错误

- [x] 开始节点限制已生效
  - [x] StartNodeModel 只返回 output 类型锚点
  - [x] 尝试连接开始节点时显示正确错误提示
  - [x] 连接被正确阻止

- [x] 结束节点限制已生效
  - [x] EndNodeModel 只返回 input 类型锚点
  - [x] 尝试从结束节点连接时显示正确错误提示
  - [x] 连接被正确阻止

- [x] 连接事件处理正确
  - [x] edge:add 事件正确调用验证函数
  - [x] 非法连接被删除
  - [x] 错误提示正确显示

- [x] 现有功能未被破坏
  - [x] 合法连接仍然可以正常创建
  - [x] 数据类型警告功能仍然正常
  - [x] 现有测试通过
