# Checklist

- [x] handleNodeSelect 方法在 insertTextAtCursor 后调用 updateNodeRefDecorations()
- [x] 选择节点属性后装饰器立即显示，不需要关闭重开编辑器
- [x] 代码修改后不影响其他功能（undo/redo 状态更新、编辑器焦点管理等）
