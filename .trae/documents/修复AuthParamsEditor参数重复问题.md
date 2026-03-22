# AuthParamsEditor.vue 参数重复问题修复计划

## 问题分析

当前代码中 `isDuplicateKey` 函数（第73-76行）检查重复时没有考虑参数位置：

```javascript
const isDuplicateKey = (id: string, key: string): boolean => {
  if (!key) return false
  return params.value.filter((p) => p.key === key && p.id !== id).length > 0
}
```

这导致 Header 和 Query 中相同名称的参数被错误地标记为重复。

## 修复方案

修改 `isDuplicateKey` 函数，增加 `location` 参数，只有在同一位置（location）下才认为参数重复。

### 修改点

**文件**: `/Users/jackxu/Desktop/code/vue/workflow/src/components/http-params/AuthParamsEditor.vue`

1. 修改 `isDuplicateKey` 函数签名，增加 `location` 参数
2. 在过滤条件中增加 `p.location === location` 判断
3. 修改 `getParamError` 函数，传递 `location` 参数给 `isDuplicateKey`

### 具体修改

1. 第73-76行 `isDuplicateKey` 函数：
```javascript
// 修改前
const isDuplicateKey = (id: string, key: string): boolean => {
  if (!key) return false
  return params.value.filter((p) => p.key === key && p.id !== id).length > 0
}

// 修改后
const isDuplicateKey = (id: string, key: string, location: 'header' | 'query'): boolean => {
  if (!key) return false
  return params.value.filter((p) => p.key === key && p.location === location && p.id !== id).length > 0
}
```

2. 第89-94行 `getParamError` 函数：
```javascript
// 修改前
const getParamError = (param: AuthParamMapping): string | undefined => {
  if (isDuplicateKey(param.id, param.key)) {
    return '参数名重复'
  }
  return getKeyError(param.key)
}

// 修改后
const getParamError = (param: AuthParamMapping): string | undefined => {
  if (isDuplicateKey(param.id, param.key, param.location)) {
    return '参数名重复'
  }
  return getKeyError(param.key)
}
```

## 验证步骤

1. 运行 `pnpm run lint` 确保代码风格正确
2. 运行 `pnpm run typecheck` 确保类型检查通过
3. 如有需要，运行 `pnpm run test` 确保相关测试通过