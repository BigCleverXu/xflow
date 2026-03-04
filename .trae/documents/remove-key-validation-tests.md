# 删除key值必填校验相关单元测试计划

## 背景
由于已经移除了节点属性名称的必填校验规则，需要删除或更新相关的单元测试，以确保测试与新的验证逻辑保持一致。

## 需要修改的测试文件

### 1. validationUtils.test.ts

**文件路径**: `/Users/jackxu/Desktop/code/vue/workflow/tests/utils/validationUtils.test.ts`

**需要修改的测试用例**:

#### `validateKeyValue` 测试组（第44-132行）
- **第69-91行**: 删除或修改"应返回无效当键名为空"相关的测试用例
  - 第69-73行: `it('应返回无效当键名为空', ...)`
  - 第75-79行: `it('应返回无效当键名只有空格', ...)`
  - 第81-85行: `it('应返回无效当键名为 null', ...)`
  - 第87-91行: `it('应返回无效当键名为 undefined', ...)`
  
  **修改方案**: 将这些测试改为验证空值应该返回有效（`valid: true`）

#### `isInvalidPropertyName` 测试组（第134-170行）
- **第144-150行**: 删除或修改空值相关的测试用例
  - 第144-146行: `it('应返回 true 当属性名为空', ...)`
  - 第148-150行: `it('应返回 true 当属性名只有空格', ...)`
  
  **修改方案**: 改为验证空值应该返回 `false`

#### `getPropertyNameError` 测试组（第172-226行）
- **第182-188行**: 删除或修改空值相关的测试用例
  - 第182-184行: `it('应返回错误信息当属性名为空', ...)`
  - 第186-188行: `it('应返回错误信息当属性名只有空格', ...)`
  - 第200-206行: `it('应返回错误信息当属性名为 null', ...)` 和 `it('应返回错误信息当属性名为 undefined', ...)`
  
  **修改方案**: 改为验证空值应该返回 `undefined`

### 2. BodyParamsEditor.test.ts

**文件路径**: `/Users/jackxu/Desktop/code/vue/workflow/tests/components/BodyParamsEditor.test.ts`

**需要修改的测试用例**:

#### 验证功能测试组（第248-331行）
- **第249-264行**: 删除"空Key应该验证失败"测试用例
  ```typescript
  it('空Key应该验证失败', () => {
    const params: BodyParamMapping[] = [{ id: 'param-1', key: '', valueType: 'node', sourceNodeId: 'node-1' }]
    // ...
    expect(result.valid).toBe(false)
    expect(result.errors.some((e: string) => e.includes('参数名不能为空'))).toBe(true)
  })
  ```
  
  **修改方案**: 完全删除此测试用例，因为空Key现在应该验证通过

- **第300-318行**: 修改"多个错误应该全部返回"测试用例
  - 当前测试包含空Key的错误，需要移除这部分
  
  **修改方案**: 更新测试数据，确保不包含空Key的场景

## 实施步骤

### 步骤1: 修改 validationUtils.test.ts
1. 修改 `validateKeyValue` 测试组中的空值测试用例
2. 修改 `isInvalidPropertyName` 测试组中的空值测试用例
3. 修改 `getPropertyNameError` 测试组中的空值测试用例

### 步骤2: 修改 BodyParamsEditor.test.ts
1. 删除"空Key应该验证失败"测试用例
2. 更新"多个错误应该全部返回"测试用例

### 步骤3: 运行测试验证
1. 运行 `pnpm run test` 确保所有测试通过
2. 检查测试覆盖率是否正常

## 预期结果

修改完成后：
- 所有测试用例应该通过
- 测试应该反映新的验证逻辑：空属性名称是允许的
- 格式验证测试（如以数字开头、包含特殊字符等）应该保留并继续通过
