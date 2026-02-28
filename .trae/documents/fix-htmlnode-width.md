# 修复HtmlNode宽度问题计划

## 问题分析

当前节点宽度设置不生效的原因：

1. **Model类型错误**：`BaseNodeModel`继承自`RectNodeModel`，但View使用的是`HtmlNode`
2. **设置方式错误**：对于HtmlNode，需要在Model的`setAttributes()`方法中设置width和height，而不是`getDefaultWidth()`

根据LogicFlow文档，HtmlNode的正确使用方式：
```javascript
import { HtmlNode, HtmlNodeModel } from "@logicflow/core";

class UmlModel extends HtmlNodeModel { 
  setAttributes() { 
    this.text.editable = false; 
    this.width = 220;
    this.height = 80;
  }
}
```

## 解决方案

### 方案：创建BaseHtmlNodeModel

创建一个新的`BaseHtmlNodeModel`类，继承自`HtmlNodeModel`，专门用于HtmlNode类型的节点。

## 实施步骤

### Step 1: 创建BaseHtmlNodeModel
- 创建 `src/nodes/base/BaseHtmlNodeModel.ts`
- 继承 `HtmlNodeModel`
- 在 `setAttributes()` 中设置 width=220, height=80
- 迁移 BaseNodeModel 中的样式配置和通用方法

### Step 2: 更新节点注册
- 更新开始节点、结束节点使用 BaseHtmlNodeModel
- 更新HTTP请求节点使用 BaseHtmlNodeModel  
- 更新逻辑节点（条件判断、开关、延迟）使用 BaseHtmlNodeModel

### Step 3: 验证
- 运行 lint 检查
- 验证节点宽度正确显示

## 受影响的文件
- `src/nodes/base/BaseHtmlNodeModel.ts` (新建)
- `src/nodes/base/index.ts` (导出新文件)
- `src/nodes/base/BaseNodeViews.ts` (可能需要调整)
- `src/nodes/base/index.ts` (节点注册)
- `src/nodes/logic/index.ts` (逻辑节点)
- `src/nodes/output/index.ts` (输出节点)
