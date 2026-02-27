# 修复 HTTP 请求节点 Headers 配置持久化问题

## Why

当用户在 HTTP 请求节点配置中选择"节点属性"作为请求头参数的来源并保存配置后，再次打开配置抽屉时，原本选择的"节点属性"选项会自动切换为"固定值"模式，导致参数配置丢失或错误。这是因为 `parseHeaders` 函数在解析 JSON 字符串时，没有正确识别和处理节点属性引用格式（`{{nodeId.fieldPath}}`），导致所有值都被错误地解析为固定值。

## What Changes

- 修复 `HeadersEditor.vue` 中的 `parseHeaders` 函数，使其能够正确识别和解析节点属性引用格式
- 当值匹配 `{{nodeId.fieldPath}}` 格式时，正确设置 `valueType: 'node'` 并解析 `sourceNodeId` 和 `sourceFieldPath`
- 保持原有的固定值解析逻辑不变

## Impact

- **Affected specs**: HTTP 请求节点配置系统
- **Affected code**:
  - `HeadersEditor.vue` - HTTP 请求头编辑器的 `parseHeaders` 函数

## ADDED Requirements

### Requirement: 节点属性引用格式解析

系统应正确识别和解析请求头值中的节点属性引用格式。

#### Scenario: 解析节点属性引用

- **GIVEN** 请求头值为 `{{node-123.data}}` 格式
- **WHEN** 系统解析配置
- **THEN** 应设置 `valueType: 'node'`、`sourceNodeId: 'node-123'`、`sourceFieldPath: 'data'`

#### Scenario: 解析节点属性引用（无字段路径）

- **GIVEN** 请求头值为 `{{node-123}}` 格式
- **WHEN** 系统解析配置
- **THEN** 应设置 `valueType: 'node'`、`sourceNodeId: 'node-123'`、`sourceFieldPath: undefined`

#### Scenario: 解析固定值

- **GIVEN** 请求头值为普通字符串（不包含 `{{}}` 格式）
- **WHEN** 系统解析配置
- **THEN** 应设置 `valueType: 'fixed'`、`fixedValue: 字符串值`

#### Scenario: 混合格式值

- **GIVEN** 请求头值包含多个节点属性引用或其他文本
- **WHEN** 系统解析配置
- **THEN** 应作为固定值处理，保持原有逻辑

## MODIFIED Requirements

### Requirement: parseHeaders 函数逻辑增强

增强 `parseHeaders` 函数，使其能够区分固定值和节点属性引用。

**修改前**：

```typescript
return Object.entries(parsed).map(([key, value]) => ({
  id: generateId('header'),
  key,
  value: String(value),
  valueType: 'fixed', // 总是固定值
  fixedValue: String(value),
  isPreset: PRESET_HEADERS.some(p => p.key === key)
}))
```

**修改后**：

```typescript
return Object.entries(parsed).map(([key, value]) => {
  const strValue = String(value)
  const nodeRefMatch = strValue.match(/^\{\{([^}]+)\}\}$/)

  if (nodeRefMatch) {
    const ref = nodeRefMatch[1].trim()
    const [nodeId, ...fieldParts] = ref.split('.')
    const fieldPath = fieldParts.length > 0 ? fieldParts.join('.') : undefined

    return {
      id: generateId('header'),
      key,
      valueType: 'node' as const,
      sourceNodeId: nodeId,
      sourceFieldPath: fieldPath,
      isPreset: PRESET_HEADERS.some(p => p.key === key)
    }
  }

  return {
    id: generateId('header'),
    key,
    valueType: 'fixed' as const,
    fixedValue: strValue,
    isPreset: PRESET_HEADERS.some(p => p.key === key)
  }
})
```

## REMOVED Requirements

无移除的需求。
