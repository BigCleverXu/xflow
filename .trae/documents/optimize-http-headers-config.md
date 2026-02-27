# HTTP请求头配置优化计划

## 需求分析

1. **删除Authorization键名及其对应值**：从预设请求头列表中移除Authorization
2. **所有预设请求头统一使用下拉选择**：禁止使用输入框，统一使用下拉选择组件

## 当前问题

在 `HeadersEditor.vue` 中：
- Authorization 预设请求头没有 `presetValues`，导致显示输入框
- User-Agent 同样没有 `presetValues`，也会显示输入框

## 优化方案

### 1. 删除Authorization预设

从 `PRESET_HEADERS` 数组中移除 Authorization 相关配置

### 2. 为所有预设请求头添加presetValues

为没有预设值的请求头添加常用选项：
- **User-Agent**: 添加常用浏览器User-Agent值
- 其他现有预设保留原有presetValues

## 修改文件

- `src/components/HeadersEditor.vue`

## 修改内容

1. 删除Authorization预设配置
2. 为User-Agent添加presetValues

```typescript
{
  key: 'User-Agent',
  label: 'User-Agent',
  description: '用户代理',
  presetValues: [
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
    'Mozilla/5.0 (iPhone; CPU iPhone OS like Mac OS X) AppleWebKit/605.1.15',
    'PostmanRuntime/7.26.8',
    'node-fetch/1.0'
  ]
}
```

## 预期效果

- 预设请求头（Content-Type, Accept, User-Agent, Cache-Control, Accept-Encoding, Accept-Language）都使用下拉选择
- 自定义请求头可以输入固定值或选择节点属性
- 移除Authorization选项（用户需使用自定义方式配置）
