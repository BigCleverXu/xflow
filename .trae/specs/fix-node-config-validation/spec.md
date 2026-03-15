# 配置节点弹窗验证问题修复 Spec

## Why
HTTP请求节点的URL字段在引用节点属性时会直接提示"请输入有效的URL地址"错误，且验证错误在用户修正后不会自动消失，影响用户体验。

## What Changes
- 修改URL验证逻辑，支持包含节点引用（`{{nodeId.fieldPath}}`）的URL格式
- 实现验证错误的实时清除机制，当用户修改字段值时自动清除对应的验证错误

## Impact
- Affected specs: URL验证逻辑、表单验证机制
- Affected code: 
  - `src/schemas/nodeSchema.ts` - URL验证schema
  - `src/composables/useNodeValidation.ts` - 验证错误管理
  - `src/components/node-config/NodeConfigFields.vue` - 字段更新处理

## ADDED Requirements

### Requirement: URL字段支持节点引用
系统 SHALL 支持URL字段包含节点引用格式 `{{nodeId.fieldPath}}`。

#### Scenario: URL包含节点引用
- **WHEN** 用户在URL字段输入 `{{node123.url}}` 或 `https://api.example.com/{{node123.path}}`
- **THEN** 系统应验证通过，不显示"请输入有效的URL地址"错误

#### Scenario: URL为纯文本
- **WHEN** 用户在URL字段输入 `https://api.example.com/users`
- **THEN** 系统应验证URL格式是否有效

### Requirement: 验证错误实时清除
系统 SHALL 在用户修改字段值时自动清除该字段的验证错误。

#### Scenario: 修正URL后错误消失
- **WHEN** URL字段显示"请输入有效的URL地址"错误
- **AND** 用户修改URL为有效值
- **THEN** 错误提示应立即消失

#### Scenario: 修正任意字段后错误消失
- **WHEN** 任意字段显示验证错误
- **AND** 用户修改该字段值
- **THEN** 该字段的验证错误应立即消失

## MODIFIED Requirements

### Requirement: URL验证Schema
原有的 `urlFieldSchema` 需要修改为支持节点引用格式的验证。

**修改前：**
```typescript
export const urlFieldSchema = z
  .string()
  .min(1, 'URL不能为空')
  .url('请输入有效的URL地址')
```

**修改后：**
```typescript
export const urlFieldSchema = z
  .string()
  .min(1, 'URL不能为空')
  .refine(
    (val) => {
      // 移除所有节点引用后验证URL格式
      const cleanedUrl = val.replace(/\{\{[^}]+\}\}/g, '')
      // 如果只剩下空字符串或只有节点引用，则通过
      if (!cleanedUrl || cleanedUrl.trim() === '') return true
      // 否则验证剩余部分是否为有效URL
      try {
        new URL(cleanedUrl)
        return true
      } catch {
        // 尝试添加协议后验证
        try {
          new URL('https://' + cleanedUrl)
          return true
        } catch {
          return false
        }
      }
    },
    { message: '请输入有效的URL地址' }
  )
```

### Requirement: 验证错误管理
`useNodeValidation` 需要提供清除单个字段验证错误的方法。

**新增方法：**
```typescript
const clearFieldError = (fieldName: string) => {
  delete validationErrors.value[fieldName]
}
```
