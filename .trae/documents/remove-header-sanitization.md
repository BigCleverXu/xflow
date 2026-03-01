# 移除日志中敏感信息脱敏功能

## 问题分析

当前 `httpRequestNode.ts` 中的 `sanitizeHeaders` 函数会将敏感的header值（如 Authorization、X-API-Key 等）替换为 `***`，导致日志中无法看到实际的token值。

**当前代码** (第244-255行)：
```typescript
const sanitizeHeaders = (headers: Record<string, string>): Record<string, string> => {
  const sensitiveKeys = ['authorization', 'x-api-key', 'x-auth-token', 'token']
  const sanitized: Record<string, string> = {}
  for (const [key, value] of Object.entries(headers)) {
    if (sensitiveKeys.some(sk => key.toLowerCase().includes(sk))) {
      sanitized[key] = '***'
    } else {
      sanitized[key] = value
    }
  }
  return sanitized
}
```

**用户期望**：
日志中显示实际的token值，如 `"Authorization": "bearer 123"` 而不是 `"Authorization": "***"`

## 解决方案

移除 `sanitizeHeaders` 函数中的脱敏逻辑，直接返回原始headers。

## 实现步骤

### 步骤1：修改 sanitizeHeaders 函数
将 `sanitizeHeaders` 函数改为直接返回原始headers，不进行脱敏处理：

```typescript
const sanitizeHeaders = (headers: Record<string, string>): Record<string, string> => {
  return { ...headers }
}
```

或者直接删除 `sanitizeHeaders` 函数，在日志记录处直接使用 `resolvedHeaders`。

### 步骤2：运行测试验证

## 注意事项

此修改会降低日志的安全性，敏感信息（如token）将明文显示在日志中。请确保：
1. 日志存储安全
2. 日志访问权限受控
3. 生产环境谨慎使用
