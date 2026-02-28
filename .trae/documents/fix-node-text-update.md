# 修复节点名称更改没有效果的 Plan

## 问题描述
根据 LogicFlow 文档 (https://docs.logic-flow.cn/docs/#/zh/api/nodeModelApi)，修复更改节点名称没有效果的问题。

## 问题分析

### 根本原因
LogicFlow 的 `BaseNodeModel.getData()` 方法返回节点数据时**不包含 `text` 属性**，只返回 `id`, `type`, `x`, `y`, `properties` 等。

当前 `BaseHtmlNodeModel.updateText()` 方法的实现：
```typescript
updateText(text: string) {
  this.text = {
    ...this.text,
    value: text
  }
  this.onUpdate()
}
```

这只更新了 `this.text.value`，但没有将文本同步到 `properties` 中。当 LogicFlow 调用 `getData()` 获取节点数据时，文本信息丢失。

### 对比正确实现
`StartNodeModel` 和 `EndNodeModel` 的实现是正确的：
```typescript
updateText(text: string) {
  this.setProperty('text', text)  // 同时更新 properties
}
```

## 修复方案

### 修改文件：`src/nodes/base/BaseHtmlNodeModel.ts`

修改 `updateText` 方法，同时更新 `this.text.value` 和 `this.properties.text`：

```typescript
updateText(text: string) {
  this.text = {
    ...this.text,
    value: text
  }
  this.properties = {
    ...this.properties,
    text: text
  }
  this.onUpdate()
}
```

### 修改文件：`src/nodes/base/BaseModel.ts`

重写 `getData()` 和 `getHistoryData()` 方法，包含 `text` 属性：

```typescript
getData(): any {
  return {
    id: this.id,
    type: (this as any).type,
    x: this.x,
    y: this.y,
    width: this.width,
    height: this.height,
    text: this.text,
    properties: this.properties,
  }
}

getHistoryData(): any {
  return {
    id: this.id,
    type: (this as any).type,
    x: this.x,
    y: this.y,
    width: this.width,
    height: this.height,
    text: this.text,
    properties: this.properties,
  }
}
```

## 实施步骤

1. 修改 `src/nodes/base/BaseHtmlNodeModel.ts` 中的 `updateText` 方法
2. 修改 `src/nodes/base/BaseModel.ts` 中的 `getData` 和 `getHistoryData` 方法
3. 运行 `pnpm run lint` 检查代码
4. 运行 `pnpm run test` 验证修复
