# 变量名称必填校验实施计划

## 问题分析

当前系统存在以下问题：
1. **缺少必填校验**：变量名（输入变量和输出变量）可以为空，没有强制要求必填
2. **UI层面未显示错误**：当变量名为空时，InputVariableItem 和 OutputVariableItem 组件不会显示错误提示
3. **保存时未校验**：节点配置保存时没有校验变量名是否为空

## 实施方案

### 1. 修改变量名验证逻辑

**文件**: `src/utils/validationUtils.ts`

**修改内容**:
- 修改 `validatePropertyName` 函数，当 name 为空时返回错误信息
- 更新错误提示为"变量key名称为必填属性，请补充完整"

**具体步骤**:
```typescript
function validatePropertyName(name: string): { valid: boolean; error?: string } {
  if (!name || name.trim() === '') {
    return { 
      valid: false, 
      error: '变量key名称为必填属性，请补充完整' 
    }
  }
  
  if (/^[0-9]/.test(name)) {
    return {
      valid: false,
      error: '只能以字母或下划线开头'
    }
  }
  
  if (!PROPERTY_NAME_REGEX.test(name)) {
    return {
      valid: false,
      error: '只能包含字母、数字或下划线'
    }
  }
  
  return { valid: true }
}
```

### 2. 更新 InputVariableItem 组件

**文件**: `src/components/InputVariableItem.vue`

**修改内容**:
- 修改 `getNameError` computed，当变量名为空时显示必填错误
- 确保错误提示正确显示

**具体步骤**:
```typescript
const getNameError = computed(() => {
  if (isDuplicate.value) return '变量名已存在'
  
  // 添加空值检查
  if (!props.variable.name || props.variable.name.trim() === '') {
    return '变量key名称为必填属性，请补充完整'
  }
  
  const result = variableNameSchema.safeParse(props.variable.name)
  if (!result.success) {
    return result.error.errors[0]?.message || ''
  }
  return ''
})
```

### 3. 更新 OutputVariableItem 组件

**文件**: `src/components/OutputVariableItem.vue`

**修改内容**:
- 修改 `getNameError` 函数逻辑，当变量名为空时显示必填错误
- 确保错误提示正确显示

**具体步骤**:
```typescript
const getNameError = computed(() => {
  if (isDuplicate.value) return '变量名已存在'
  
  // 添加空值检查
  if (!props.variable.name || props.variable.name.trim() === '') {
    return '变量key名称为必填属性，请补充完整'
  }
  
  return getPropertyNameError(props.variable.name) || ''
})
```

### 4. 增强节点配置保存校验

**文件**: `src/composables/useNodeConfig.ts`

**修改内容**:
- 在 `saveConfig` 方法中添加变量名必填校验
- 校验所有输入变量和输出变量的名称是否已填写

**具体步骤**:
```typescript
const validateVariables = (variables: InputVariable[]): boolean => {
  for (const variable of variables) {
    if (!variable.name || variable.name.trim() === '') {
      return false
    }
    if (variable.children && variable.children.length > 0) {
      if (!validateVariables(variable.children)) {
        return false
      }
    }
  }
  return true
}

const saveConfig = async (validateFn: () => boolean, onSuccess?: (updatedNode: any) => void) => {
  // 添加变量名校验
  if (isStartNode.value && !validateVariables(inputVariables.value)) {
    toast.error('配置验证失败', { description: '输入变量名称不能为空' })
    return
  }
  
  if (isEndNode.value && !validateVariables(outputVariables.value)) {
    toast.error('配置验证失败', { description: '输出变量名称不能为空' })
    return
  }
  
  if (!validateFn()) {
    return
  }
  
  // ... 原有保存逻辑
}
```

### 5. 添加单元测试

**文件**: `tests/utils/validationUtils.test.ts`（如果已存在则追加）

**测试内容**:
- 测试空字符串变量名返回错误
- 测试纯空白字符变量名返回错误
- 测试有效变量名通过校验
- 测试变量名格式错误提示

**具体步骤**:
```typescript
describe('validatePropertyName', () => {
  it('应该拒绝空字符串', () => {
    const result = validatePropertyName('')
    expect(result.valid).toBe(false)
    expect(result.error).toBe('变量key名称为必填属性，请补充完整')
  })
  
  it('应该拒绝纯空白字符', () => {
    const result = validatePropertyName('   ')
    expect(result.valid).toBe(false)
    expect(result.error).toBe('变量key名称为必填属性，请补充完整')
  })
  
  it('应该接受有效的变量名', () => {
    const result = validatePropertyName('valid_name')
    expect(result.valid).toBe(true)
    expect(result.error).toBeUndefined()
  })
})
```

## 实施顺序

1. **第一步**: 修改 `src/utils/validationUtils.ts`，更新验证逻辑
2. **第二步**: 更新 `src/components/InputVariableItem.vue`，显示必填错误
3. **第三步**: 更新 `src/components/OutputVariableItem.vue`，显示必填错误
4. **第四步**: 增强 `src/composables/useNodeConfig.ts` 的保存校验
5. **第五步**: 添加单元测试并运行验证
6. **第六步**: 运行 lint 和 test 确保代码质量

## 预期效果

1. ✅ 变量名为空时，输入框下方显示红色错误提示"变量key名称为必填属性，请补充完整"
2. ✅ 变量名输入框显示红色边框高亮
3. ✅ 节点配置保存时，如果存在空变量名，阻止保存并显示错误提示
4. ✅ 所有单元测试通过
5. ✅ 代码质量检查通过

## 注意事项

1. 保持与现有重复校验的兼容性
2. 错误提示优先级：必填校验 > 格式校验 > 重复校验
3. 确保嵌套变量（children）也能正确校验
4. 不影响已有流程数据的加载和使用
