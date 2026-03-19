# 优化 HTTP 请求节点请求体 - 内容类型切换时清空值

## 问题分析

在 `BodyParamsEditor.vue` 组件中，当用户切换内容类型（JSON、Form-Data、x-www-form-urlencoded）时，之前定义的请求体参数值没有被清空。这导致用户体验不佳，用户需要手动删除之前输入的参数。

### 问题代码位置

[BodyParamsEditor.vue#L153-162](file:///Users/jackxu/Desktop/code/vue/workflow/src/components/http-params/BodyParamsEditor.vue#L153-162)

当前代码：
```typescript
watch(
  () => selectedContentType.value,
  (newType) => {
    if (newType === 'json') {
      jsonContent.value = bodyParamsToJson()
      jsonError.value = null
    }
  },
  { immediate: true },
)
```

问题：只有切换到 `json` 时才处理逻辑，切换到其他类型（`form-data`、`x-www-form-urlencoded`）时没有清空之前的值。

## 解决方案

修改 `BodyParamsEditor.vue` 中的 watch，当内容类型切换时，将之前的 bodyParams 值清空。

### 具体修改步骤

1. 修改 [BodyParamsEditor.vue#L153-162](file:///Users/jackxu/Desktop/code/vue/workflow/src/components/http-params/BodyParamsEditor.vue#L153-162) 的 watch 逻辑：
   - 当内容类型从任何类型切换到任何其他类型时，清空 `params` 值（即 `emit('update:modelValue', [])`）
   - 当切换到 `json` 类型时，同时更新 `jsonContent`

### 预期行为

- 用户在 JSON 模式下输入了一些参数
- 用户切换到 Form-Data 模式
- **之前输入的参数应该被自动清空**
- 用户看到空白的参数列表，可以重新开始配置