# HTTP请求节点请求体参数选择器 Spec

## Why
当前HTTP请求节点的请求体配置仅支持手动输入文本，用户无法方便地引用上游节点的输出属性作为请求参数。需要提供一个可视化的表格组件，让用户能够通过下拉选择的方式配置请求参数，并自动映射上游节点的属性值到HTTP请求体中。

## What Changes
- 在HTTP请求节点的请求体配置区域添加表格组件（BodyParamsEditor）
- 表格包含"Key"和"Value"两列，支持添加、删除行
- Key列允许用户手动输入参数名称
- Value列提供下拉选择功能，选项为当前节点之前所有已连接节点的可用属性
- 修改HTTP请求执行器，支持从配置的参数映射中解析并构建请求体
- 实现实时验证功能，确保参数配置的有效性和完整性

## Impact
- Affected specs: HTTP请求节点配置、节点执行器
- Affected code:
  - `src/components/BodyParamsEditor.vue` - 新增请求体参数编辑器组件
  - `src/config/nodeConfigSchemas.ts` - 添加新的配置字段类型
  - `src/components/NodeConfig.vue` - 集成新的编辑器组件
  - `src/nodes/executors/index.ts` - 修改HTTP请求执行器支持参数映射
  - `src/types/model/node.ts` - 添加请求体参数映射类型定义

## ADDED Requirements

### Requirement: 请求体参数表格组件
系统必须提供请求体参数表格编辑器组件，用于配置HTTP请求的请求体参数。

#### Scenario: 表格组件渲染
- **WHEN** 用户打开HTTP请求节点的配置面板
- **THEN** 在请求体配置区域显示表格组件，包含Key和Value两列

#### Scenario: 添加参数行
- **WHEN** 用户点击"添加参数"按钮
- **THEN** 表格新增一行，Key和Value初始为空

#### Scenario: 删除参数行
- **WHEN** 用户点击某行的删除按钮
- **THEN** 该行从表格中移除

### Requirement: Key列手动输入
Key列必须支持用户手动输入参数名称。

#### Scenario: 输入参数名
- **WHEN** 用户在Key列输入文本
- **THEN** 参数名称被保存到配置中

#### Scenario: 空Key验证
- **WHEN** 用户提交配置时某行的Key为空
- **THEN** 显示验证错误提示"参数名不能为空"

### Requirement: Value列下拉选择
Value列必须提供下拉选择功能，选项来自上游节点的输出属性。

#### Scenario: 显示上游节点属性
- **WHEN** 用户点击Value列的下拉选择器
- **THEN** 显示当前节点之前所有已连接节点的可用属性列表

#### Scenario: 选择节点属性
- **WHEN** 用户从下拉列表中选择某个节点的某个属性
- **THEN** 该属性被映射到对应的请求参数值

#### Scenario: 无上游节点时
- **WHEN** 当前节点没有上游连接节点
- **THEN** Value列下拉列表显示空或提示"无可用上游节点"

### Requirement: 请求体参数映射类型
系统必须定义请求体参数映射的数据类型。

#### Scenario: 参数映射数据结构
- **WHEN** 保存请求体参数配置
- **THEN** 每个参数包含id、key、sourceNodeId、sourceFieldPath字段

### Requirement: HTTP请求执行器支持参数映射
HTTP请求执行器必须支持从参数映射配置构建请求体。

#### Scenario: 构建JSON请求体
- **WHEN** HTTP请求方法为POST/PUT/PATCH且配置了参数映射
- **THEN** 执行器从上游节点输出中获取对应属性值，构建JSON请求体

#### Scenario: 属性值解析
- **WHEN** 执行器解析参数映射
- **THEN** 根据sourceNodeId和sourceFieldPath从执行上下文中获取实际值

### Requirement: 实时验证功能
系统必须提供参数配置的实时验证功能。

#### Scenario: Key重复验证
- **WHEN** 用户输入的Key与已有Key重复
- **THEN** 显示警告提示"参数名重复"

#### Scenario: 必填验证
- **WHEN** 用户尝试保存配置时存在未完成的参数行（Key或Value未填写）
- **THEN** 显示验证错误，阻止保存

### Requirement: 单元测试覆盖
所有新增功能必须通过单元测试验证。

#### Scenario: 组件渲染测试
- **WHEN** 运行单元测试
- **THEN** BodyParamsEditor组件正确渲染表格和交互元素

#### Scenario: 参数映射逻辑测试
- **WHEN** 运行单元测试
- **THEN** 参数映射的添加、删除、选择功能正常工作

#### Scenario: 执行器测试
- **WHEN** 运行单元测试
- **THEN** HTTP请求执行器正确解析参数映射并构建请求体

## MODIFIED Requirements

### Requirement: HTTP请求节点配置Schema
修改HTTP请求节点的配置Schema，添加请求体参数映射字段。

**原实现：**
```typescript
// src/config/nodeConfigSchemas.ts
'http-request': [
  { key: 'method', label: '请求方法', type: 'select', options: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'], required: false },
  { key: 'url', label: 'URL', type: 'url-with-selector', required: false },
  { key: 'body', label: '请求体', type: 'textarea', required: false },
  { key: 'timeout', label: '超时(ms)', type: 'number', required: false }
]
```

**新实现：**
```typescript
// src/config/nodeConfigSchemas.ts
'http-request': [
  { key: 'method', label: '请求方法', type: 'select', options: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'], required: false },
  { key: 'url', label: 'URL', type: 'url-with-selector', required: false },
  { key: 'body', label: '请求体', type: 'textarea', required: false },
  { key: 'bodyParams', label: '请求体参数', type: 'body-params-editor', required: false },
  { key: 'timeout', label: '超时(ms)', type: 'number', required: false }
]
```

### Requirement: HTTP请求执行器请求体构建
修改HTTP请求执行器，支持从参数映射构建请求体。

**原实现：**
```typescript
// src/nodes/executors/index.ts
if (['POST', 'PUT', 'PATCH'].includes(method) && body) {
  fetchOptions.body = body
}
```

**新实现：**
```typescript
// src/nodes/executors/index.ts
let requestBody = body
if (bodyParams && Array.isArray(bodyParams) && bodyParams.length > 0) {
  const paramsObj: Record<string, any> = {}
  for (const param of bodyParams) {
    if (param.key && param.sourceNodeId) {
      const nodeOutput = executionStore.getNodeOutput(param.sourceNodeId)
      if (nodeOutput !== undefined) {
        paramsObj[param.key] = param.sourceFieldPath 
          ? getNestedValue(nodeOutput, param.sourceFieldPath) 
          : nodeOutput
      }
    }
  }
  requestBody = JSON.stringify(paramsObj)
}

if (['POST', 'PUT', 'PATCH'].includes(method) && requestBody) {
  fetchOptions.body = requestBody
}
```

## REMOVED Requirements
无移除的需求。
