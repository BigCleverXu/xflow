# HTTP请求节点显示优化计划

## 问题分析

当前HTTP请求节点存在以下问题：
1. URL没有正确显示在节点中
2. 没有显示返回的三个输出属性（data, headers, status）

## 当前代码分析

查看 `src/nodes/output/views.ts` 中的 `HttpRequestNodeView`：
- 已有显示URL的代码逻辑
- 已有解析变量引用的方法 `parseUrlVariables`
- 但没有显示输出属性（data, headers, status）

## 实现步骤

### Step 1: 修改 HttpRequestNodeView.getContentHtml 方法
在 `src/nodes/output/views.ts` 中修改 `getContentHtml` 方法：
1. 确保 URL 正确显示（检查属性读取是否正确）
2. 添加输出属性显示区域
3. 显示三个输出属性：data (string), headers (string), status (number)
4. 使用类型颜色标签区分不同类型

### Step 2: 调整节点布局
优化节点内容布局：
- 第一行：HTTP方法标签
- 第二行：请求URL
- 第三行：输出属性列表（data, headers, status）

### Step 3: 验证修改
运行 lint 检查确保代码正确

## 预期效果

节点显示内容：
```
[GET]
https://api.example.com/...
输出: data [string] headers [string] status [number]
```
