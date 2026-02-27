# 修复HTTP请求节点执行日志功能 - 实施计划

## 问题分析

### 当前问题
在 `executeHttpRequestNode` 函数（`/Users/jackxu/Desktop/code/vue/workflow/src/nodes/executors/index.ts`）中，执行日志记录的请求头数据格式为未解析的模板字符串形式。

### 根本原因
代码中存在两个版本的headers：
1. **parsedHeaders**（第663-669行）：从JSON解析出来的原始headers，包含 `{{nodeId.field}}` 模板字符串
2. **resolvedHeaders**（第671-674行）：解析后的headers，模板字符串已被替换为实际值

**问题所在**：日志记录时使用的是 `parsedHeaders`（第736行和第779行），而不是 `resolvedHeaders`。

### 影响范围
- 第736行：成功响应时的日志记录
- 第779行：错误响应时的日志记录

## 实施步骤

### 步骤1：修改成功响应的日志记录
**位置**：第736行  
**修改前**：
```typescript
headers: parsedHeaders,
```

**修改后**：
```typescript
headers: resolvedHeaders,
```

### 步骤2：修改错误响应的日志记录
**位置**：第779行  
**修改前**：
```typescript
headers: parsedHeaders,
```

**修改后**：
```typescript
headers: resolvedHeaders,
```

### 步骤3：保留原始配置信息（可选优化）
为了调试目的，可以在日志中同时保留原始模板和解析后的值：

```typescript
request: {
  method,
  url,
  resolvedFrom: rawUrl !== url ? rawUrl : undefined,
  headers: resolvedHeaders,           // 解析后的实际值
  headersTemplate: parsedHeaders,     // 原始模板（仅当有模板时）
  body: requestBody || undefined,
  bodyParams: bodyParams && Array.isArray(bodyParams) && bodyParams.length > 0 ? bodyParams : undefined
}
```

但根据需求，只需显示实际值即可，因此采用简单方案。

### 步骤4：验证修复
1. 运行单元测试确保不破坏现有功能
2. 手动测试验证日志输出正确

## 验证清单

- [ ] 成功响应时日志显示解析后的headers
- [ ] 错误响应时日志显示解析后的headers
- [ ] 所有单元测试通过
- [ ] 类型检查通过
- [ ] 不影响其他日志内容

## 风险评估

**风险等级**：低

**理由**：
1. 修改范围小，仅涉及两处日志记录
2. `resolvedHeaders` 变量已存在且正确计算
3. 不影响实际的HTTP请求逻辑
4. 仅影响日志显示，不影响功能

## 测试计划

### 单元测试
运行现有测试确保不破坏功能：
```bash
npm test -- --run
```

### 手动测试场景
1. 创建包含节点属性引用的请求头配置
2. 执行HTTP请求节点
3. 检查执行日志，确认headers显示实际值而非模板字符串

## 预期结果

修复后，执行日志中的headers将显示：
```json
{
  "headers": {
    "abc": "actual_value_from_node"
  }
}
```

而不是：
```json
{
  "headers": {
    "abc": "{{start-node-1772196818174.a}}"
  }
}
```
