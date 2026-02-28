# 修复HTTP请求头参数（节点属性模式）未使用问题计划

## 问题分析

在 `src/nodes/executors/index.ts` 的 `executeHttpRequestNode` 函数中：

1. **第543行** 解构了 `headers` 字符串字段，但**没有**解构 `headerParams` 数组
2. **第700-704行** 只解析了旧的 `headers` 字符串，完全没有处理 `headerParams`
3. 因此用户配置的节点属性模式的请求头参数**完全没有被使用**

## 修复步骤

### 步骤1: 修改解构赋值

* 位置: `src/nodes/executors/index.ts` 第543行

* 修改: 添加 `headerParams` 的解构

### 步骤2: 添加headerParams处理逻辑

* 位置: `src/nodes/executors/index.ts` 第704行之后

* 修改: 在解析 `headers` 字符串后，添加处理 `headerParams` 数组的逻辑

* 逻辑应类似于 `bodyParams` 的处理方式：

  * 遍历 `headerParams` 数组

  * 如果是 `fixed` 模式，直接使用 `fixedValue`

  * 如果是 `node` 模式，从 `executionStore` 获取上游节点输出

### 步骤3: 验证编译

* 运行 `pnpm run lint` 确保无类型错误

