# Checklist

## Monaco Editor 集成
- [x] 对象类型使用 Monaco Editor 输入 - 已替换 Textarea
- [x] 数组类型使用 Monaco Editor 输入 - 已替换 Textarea
- [x] Monaco Editor 语言设置为 JSON - `language="json"`
- [x] Monaco Editor 高度适当 - min-height="100px", max-height="200px"

## 子属性显示
- [x] 对象类型不显示子属性输入区域 - 添加了 `variable.type !== DataType.OBJECT` 条件
- [x] 数组类型不显示子属性输入区域 - 添加了 `variable.type !== DataType.ARRAY` 条件
- [x] 其他类型正常显示子属性（如有）- 条件判断保留原有逻辑
