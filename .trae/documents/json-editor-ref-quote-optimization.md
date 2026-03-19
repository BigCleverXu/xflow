# JSON编辑器上游节点引用插入格式优化计划

## 问题描述
当前在JSON编辑器中选择上游节点属性后，插入的是 `{{nodeId.fieldPath}}` 格式，这在JSON中不是有效的字符串值。用户期望插入的是带引号的字符串形式 `"{{nodeId.fieldPath}}"`。

## 解决方案
修改 `JsonEditorWithRef.vue` 组件中的 `handleNodeSelect` 方法，在插入路径字符串时自动添加引号包裹。

## 实现步骤

### 步骤1：修改路径字符串生成逻辑
在 `handleNodeSelect` 方法中，将生成的路径字符串用引号包裹：
- 原格式：`{{nodeId.fieldPath}}`
- 新格式：`"{{nodeId.fieldPath}}"`

### 步骤2：处理引号转义
确保在已有引号的上下文中不会产生双重引号问题。需要检测光标位置的上下文：
- 如果光标在字符串值位置（已有引号），则不添加额外引号
- 如果光标在非字符串位置，则添加引号

### 步骤3：验证修改
- 运行类型检查
- 运行代码规范检查

## 代码修改位置
- 文件：`d:\self\test-node-red\src\components\ui\monaco-editor\JsonEditorWithRef.vue`
- 方法：`handleNodeSelect`
- 行号：约145-155行

## 修改内容
```typescript
// 修改前
const handleNodeSelect = (selection: { nodeId: string; fieldPath?: string; dataType?: DataType }) => {
  let pathString: string
  if (selection.fieldPath) {
    pathString = `{{${selection.nodeId}.${selection.fieldPath}}}`
  } else {
    pathString = `{{${selection.nodeId}}}`
  }
  insertTextAtCursor(pathString)
  // ...
}

// 修改后
const handleNodeSelect = (selection: { nodeId: string; fieldPath?: string; dataType?: DataType }) => {
  let pathString: string
  if (selection.fieldPath) {
    pathString = `"{{${selection.nodeId}.${selection.fieldPath}}}"`
  } else {
    pathString = `"{{${selection.nodeId}}}"`
  }
  insertTextAtCursor(pathString)
  // ...
}
```
