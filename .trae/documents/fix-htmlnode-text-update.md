# 修复HtmlNode名称显示和更新问题计划

## 问题分析

### 问题1：显示了两个节点名称
通过分析LogicFlow源码发现：
- `BaseNode.render()` 方法会调用 `this.getShape()` 和 `this.getText()`
- `HtmlNode.getShape()` 只返回 `foreignObject` 元素
- 但 `BaseNode.render()` 仍会调用 `getText()` 渲染默认text元素
- 所以HtmlNode会同时显示：foreignObject中的HTML内容 + 默认的text元素

### 问题2：修改名称保存后没有效果
从HtmlNode源码分析：
- `shouldUpdate()` 方法比较 `preProperties` 和 `currentProperties`
- `currentProperties = JSON.stringify(model.properties)`
- `lf.updateText()` 更新的是 `model.text`，不是 `model.properties`
- 所以 `shouldUpdate()` 返回false，不会触发 `setHtml()` 重新渲染

## 解决方案

### 方案1：重写getText方法
在 `BaseNodeView` 中重写 `getText()` 方法返回null，阻止默认text渲染。

### 方案2：触发properties变化
在 `useNodeConfig.ts` 保存配置时，除了调用 `lf.updateText()`，还需要更新一个时间戳属性来触发重新渲染。

## 实施步骤

### Step 1: 修改BaseNodeView
- 重写 `getText()` 方法返回null
- 这样HtmlNode就不会渲染默认的text元素

### Step 2: 修改useNodeConfig
- 在保存配置时，添加一个 `_forceUpdate` 时间戳属性
- 这样可以触发HtmlNode的 `shouldUpdate()` 返回true

### Step 3: 验证修复
- 验证只显示一个节点名称
- 验证修改名称后正确更新显示

## 代码修改

### BaseNodeView.ts 修改

```typescript
export abstract class BaseNodeView extends HtmlNode {
  // 重写getText返回null，不渲染默认text
  getText() {
    return null
  }
  
  // 移除之前的getTextStyle方法
}
```

### useNodeConfig.ts 修改

在saveConfig函数中，确保每次保存都触发properties变化：

```typescript
lf.value.updateText(node.value.id, nodeName.value.trim())
lf.value.setProperties(node.value.id, {
  ...updatedProperties,
  _forceUpdate: Date.now()  // 添加时间戳触发重新渲染
})
```

## 受影响的文件
- `src/nodes/base/BaseNodeView.ts`
- `src/composables/useNodeConfig.ts`
