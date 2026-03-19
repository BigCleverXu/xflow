# Checklist

- [x] nodeRefDecoration.ts 模块正确导出装饰器相关函数和类型
- [x] 装饰器使用正则表达式匹配节点引用格式 `{{nodeId.property}}` 或 `"{{nodeId.property}}"`
- [x] 装饰器正确将 `nodeId` 部分替换为节点的 `label` 中文名称
- [x] 装饰器属性部分（.property）保持不变
- [x] 装饰器随编辑器内容变化实时更新
- [x] 装饰器随上游节点列表变化实时更新
- [x] 装饰样式与编辑器主题协调（使用主题适配的颜色）
- [x] 复制编辑器内容时返回原始文本，不受装饰影响
- [x] 节点ID不存在时正确忽略，不报错
- [x] 使用 deltaDecorations 进行增量更新，保证性能
