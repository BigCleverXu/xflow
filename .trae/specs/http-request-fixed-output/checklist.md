# Checklist

- [x] HTTP请求节点模型定义了三个固定输出属性（data、headers、status）
- [x] data属性类型为字符串（DataType.STRING）
- [x] headers属性类型为字符串（DataType.STRING）
- [x] status属性类型为数字（DataType.NUMBER）
- [x] HTTP请求执行器将响应数据序列化为字符串存储在data字段
- [x] HTTP请求执行器将响应头序列化为JSON字符串存储在headers字段
- [x] HTTP请求执行器保持状态码为数字类型存储在status字段
- [x] 变量选择器中正确显示HTTP请求节点的三个输出属性
- [x] 变量选择器中属性类型标识正确显示
- [x] 下游节点能够选择HTTP请求节点的data、headers、status属性
