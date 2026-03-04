# HTTP请求节点参数Key必填校验实施计划

## 问题分析

当前HTTP请求节点的三个参数配置组件存在以下问题：
1. **鉴权参数配置** (AuthParamsEditor.vue): key值为空时不显示错误提示
2. **请求头参数配置** (HeadersEditor.vue): key值为空时不显示错误提示
3. **请求体参数配置** (BodyParamsEditor.vue): key值为空时不显示错误提示

所有组件的 `getKeyError` 方法都使用了 `if (!key) return undefined`，导致空值时不显示任何错误。

## 实施方案

### 1. 更新 Schema 错误提示

**文件**: `src/schemas/httpParamsSchema.ts`

**修改内容**:
- 更新 `headerKeySchema` 的错误提示为"key名称为必填属性，请补充完整"
- 更新 `paramKeySchema` 的错误提示为"key名称为必填属性，请补充完整"

**具体步骤**:
```typescript
export const headerKeySchema = z
  .string()
  .min(1, 'key名称为必填属性，请补充完整')
  .max(100, '键名不能超过100个字符')

export const paramKeySchema = z
  .string()
  .min(1, 'key名称为必填属性，请补充完整')
  .max(50, '参数名不能超过50个字符')
  .regex(/^[a-zA-Z_][a-zA-Z0-9_-]*$/, '只能以字母或下划线开头，且只能包含字母、数字、下划线或连字符')
```

### 2. 更新 AuthParamsEditor 组件

**文件**: `src/components/AuthParamsEditor.vue`

**修改内容**:
- 修改 `getKeyError` 方法，当key为空时返回必填错误
- 确保错误提示正确显示

**具体步骤**:
```typescript
const getKeyError = (key: string): string | undefined => {
  if (!key || key.trim() === '') {
    return 'key名称为必填属性，请补充完整'
  }
  const result = paramKeySchema.safeParse(key)
  if (!result.success) {
    return result.error.errors[0]?.message
  }
  return undefined
}
```

### 3. 更新 HeadersEditor 组件

**文件**: `src/components/HeadersEditor.vue`

**修改内容**:
- 修改 `getKeyError` 方法，当key为空时返回必填错误
- 确保错误提示正确显示

**具体步骤**:
```typescript
const getKeyError = (key: string): string | undefined => {
  if (!key || key.trim() === '') {
    return 'key名称为必填属性，请补充完整'
  }
  const result = headerKeySchema.safeParse(key)
  if (!result.success) {
    return result.error.errors[0]?.message
  }
  return undefined
}
```

### 4. 更新 BodyParamsEditor 组件

**文件**: `src/components/BodyParamsEditor.vue`

**修改内容**:
- 修改 `getKeyError` 方法，当key为空时返回必填错误
- 确保错误提示正确显示

**具体步骤**:
```typescript
const getKeyError = (key: string): string | undefined => {
  if (!key || key.trim() === '') {
    return 'key名称为必填属性，请补充完整'
  }
  const result = paramKeySchema.safeParse(key)
  if (!result.success) {
    return result.error.errors[0]?.message
  }
  return undefined
}
```

### 5. 增强节点配置保存校验

**文件**: `src/composables/useNodeConfig.ts`

**修改内容**:
- 在 `saveConfig` 方法中添加HTTP请求参数key的必填校验
- 校验所有鉴权参数、请求头参数和请求体参数的key是否已填写

**具体步骤**:
```typescript
const validateHttpParams = (): boolean => {
  if (!isHttpRequestNode.value) return true
  
  const authParams = nodeProperties.value.authParams || []
  const headerParams = nodeProperties.value.headerParams || []
  const bodyParams = nodeProperties.value.bodyParams || []
  
  // 校验鉴权参数
  for (const param of authParams) {
    if (!param.key || param.key.trim() === '') {
      toast.error('配置验证失败', { description: '鉴权参数key不能为空' })
      return false
    }
  }
  
  // 校验请求头参数
  for (const header of headerParams) {
    if (!header.key || header.key.trim() === '') {
      toast.error('配置验证失败', { description: '请求头参数key不能为空' })
      return false
    }
  }
  
  // 校验请求体参数
  for (const param of bodyParams) {
    if (!param.key || param.key.trim() === '') {
      toast.error('配置验证失败', { description: '请求体参数key不能为空' })
      return false
    }
  }
  
  return true
}

const saveConfig = async (validateFn: () => boolean, onSuccess?: (updatedNode: any) => void) => {
  // 添加HTTP参数校验
  if (!validateHttpParams()) {
    return
  }
  
  // ... 原有保存逻辑
}
```

### 6. 添加单元测试

**文件**: `tests/schemas/httpParamsSchema.test.ts`（新建或追加）

**测试内容**:
- 测试空字符串key返回错误
- 测试纯空白字符key返回错误
- 测试有效key通过校验
- 测试key格式错误提示

**具体步骤**:
```typescript
describe('httpParamsSchema', () => {
  describe('headerKeySchema', () => {
    it('应该拒绝空字符串', () => {
      const result = headerKeySchema.safeParse('')
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.errors[0].message).toBe('key名称为必填属性，请补充完整')
      }
    })
    
    it('应该拒绝纯空白字符', () => {
      const result = headerKeySchema.safeParse('   ')
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.errors[0].message).toBe('key名称为必填属性，请补充完整')
      }
    })
    
    it('应该接受有效的key', () => {
      const result = headerKeySchema.safeParse('Content-Type')
      expect(result.success).toBe(true)
    })
  })
  
  describe('paramKeySchema', () => {
    it('应该拒绝空字符串', () => {
      const result = paramKeySchema.safeParse('')
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.errors[0].message).toBe('key名称为必填属性，请补充完整')
      }
    })
    
    it('应该拒绝纯空白字符', () => {
      const result = paramKeySchema.safeParse('   ')
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.errors[0].message).toBe('key名称为必填属性，请补充完整')
      }
    })
    
    it('应该接受有效的key', () => {
      const result = paramKeySchema.safeParse('user_name')
      expect(result.success).toBe(true)
    })
  })
})
```

## 实施顺序

1. **第一步**: 更新 `src/schemas/httpParamsSchema.ts`，修改错误提示
2. **第二步**: 更新 `src/components/AuthParamsEditor.vue`，显示必填错误
3. **第三步**: 更新 `src/components/HeadersEditor.vue`，显示必填错误
4. **第四步**: 更新 `src/components/BodyParamsEditor.vue`，显示必填错误
5. **第五步**: 增强 `src/composables/useNodeConfig.ts` 的保存校验
6. **第六步**: 添加单元测试并运行验证
7. **第七步**: 运行 lint 和 test 确保代码质量

## 预期效果

1. ✅ 参数key为空时，输入框下方显示红色错误提示"key名称为必填属性，请补充完整"
2. ✅ 参数key输入框显示红色边框高亮
3. ✅ 节点配置保存时，如果存在空key，阻止保存并显示错误提示
4. ✅ 所有单元测试通过
5. ✅ 代码质量检查通过

## 注意事项

1. 保持与现有重复校验的兼容性
2. 错误提示优先级：必填校验 > 格式校验 > 重复校验
3. 确保三个组件（鉴权、请求头、请求体）的行为一致
4. 不影响已有流程数据的加载和使用
5. 注意区分 headerKeySchema 和 paramKeySchema 的不同验证规则
