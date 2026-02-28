# 修复HTTP请求头参数inputData记录缺失问题计划

## 问题分析

在 `src/nodes/executors/index.ts` 的 `executeHttpRequestNode` 函数中：

1. `getHeadersInputData` 函数（第599-634行）只解析旧的 `headers` 字符串字段
2. 该函数不处理新的 `headerParams` 数组
3. 因此当用户使用 `headerParams`（节点属性模式）时，执行日志的inputData中没有记录请求头参数配置

## 修复步骤

### 步骤1: 修改getHeadersInputData函数
- 位置: `src/nodes/executors/index.ts` 第599-634行
- 修改: 在解析 `headers` 字符串后，添加处理 `headerParams` 数组的逻辑
- 逻辑应类似于 `getBodyParamsInputData` 函数：
  - 遍历 `headerParams` 数组
  - 如果是 `fixed` 模式，记录"固定值"
  - 如果是 `node` 模式，从 `executionStore` 获取上游节点输出并记录

### 步骤2: 验证编译
- 运行 `pnpm run lint` 确保无类型错误
