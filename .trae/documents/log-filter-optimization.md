# 日志过滤优化计划

## 问题描述
当前日志过滤功能完全移除了节点ID引用（如"HTTP请求1的data.token属性"），导致日志丢失了数据来源的可追溯性。用户希望在减少日志数据量的同时，保留关键的数据来源信息。

## 优化目标
在日志中保留节点来源信息，但不包含节点ID（node_xxx格式的标识符）。

## 实施方案

### 步骤 1: 修改日志过滤工具函数
修改 `src/utils/logFilterUtils.ts` 中的 `filterNodeIdFromInputData` 函数：

**过滤前示例**：
```json
{
  "请求头-Authorization": {
    "HTTP请求1(node_123)的data.token属性": "Bearer xxx"
  }
}
```

**当前过滤后**：
```json
{
  "请求头-Authorization": {
    "data.token": "Bearer xxx"
  }
}
```

**优化后**（保留节点名称，移除ID）：
```json
{
  "请求头-Authorization": {
    "[HTTP请求1] data.token": "Bearer xxx"
  }
}
```

### 步骤 2: 更新单元测试
修改 `tests/utils/logFilterUtils.test.ts`：
- 添加新的测试用例验证保留节点名称的过滤功能

### 步骤 3: 执行测试验证
- 运行单元测试确保功能正确
- 运行回归测试确保不影响现有功能
- 运行 Lint 检查确保代码质量

## 预期效果
- 日志体积显著减小（移除node_xxx格式的ID）
- 保留数据来源可追溯性（保留节点名称如"HTTP请求1"）
- 关键业务数据完整保留
