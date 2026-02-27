# HTTP请求头参数配置增强 Spec

## Why
当前HTTP请求节点的请求头配置仅支持手动输入文本或使用固定值，无法像请求体参数那样方便地引用上游节点的输出属性。用户需要在HTTP请求头中动态使用上游节点的属性值，因此需要增强请求头配置功能。

## What Changes
- 创建 `HeaderParamsEditor` 组件，功能与 `BodyParamsEditor` 对齐
- 扩展类型定义，支持请求头参数的节点属性选择和固定值两种模式
- 修改HTTP请求执行器，支持解析请求头参数映射配置

## Impact
- Affected specs: enhance-body-params-fixed-value, http-body-params-selector
- Affected code:
  - `src/components/HeaderParamsEditor.vue` - 新增请求头参数编辑器组件
  - `src/types/model/node.ts` - 扩展HeaderParamMapping类型
  - `src/nodes/executors/index.ts` - 修改HTTP请求执行器支持请求头参数映射
  - `src/config/nodeConfigSchemas.ts` - 添加请求头参数配置字段

## ADDED Requirements

### Requirement: 请求头参数表格组件
系统必须提供请求头参数表格编辑器组件，用于配置HTTP请求的请求头参数。

#### Scenario: 表格组件渲染
- **WHEN** 用户打开HTTP请求节点的配置面板
- **THEN** 在请求头配置区域显示表格组件，包含Key、Value和操作列

#### Scenario: 添加参数行
- **WHEN** 用户点击"添加请求头"按钮
- **THEN** 表格新增一行，Key和Value初始为空

#### Scenario: 删除参数行
- **WHEN** 用户点击某行的删除按钮
- **THEN** 该行从表格中移除

### Requirement: Value列模式切换
请求头参数编辑器必须支持"节点属性"和"固定值"两种模式。

#### Scenario: 切换到固定值模式
- **WHEN** 用户点击Value列的模式切换按钮
- **THEN** 参数从节点属性模式切换到固定值模式，显示输入框

#### Scenario: 切换到节点属性模式
- **WHEN** 用户在固定值模式下点击切换按钮
- **THEN** 参数切换回节点属性模式，显示节点选择器

### Requirement: Key列手动输入
Key列必须支持用户手动输入请求头名称。

#### Scenario: 输入请求头名称
- **WHEN** 用户在Key列输入文本
- **THEN** 请求头名称被保存到配置中

#### Scenario: 空Key验证
- **WHEN** 用户提交配置时某行的Key为空
- **THEN** 显示验证错误提示"请求头名称不能为空"

### Requirement: Value列节点属性选择
Value列必须提供下拉选择功能，选项来自上游节点的输出属性。

#### Scenario: 显示上游节点属性
- **WHEN** 用户点击Value列的下拉选择器
- **THEN** 显示当前节点之前所有已连接节点的可用属性列表

#### Scenario: 选择节点属性
- **WHEN** 用户从下拉列表中选择某个节点的某个属性
- **THEN** 该属性被映射到对应的请求头值

### Requirement: Value列固定值输入
Value列必须支持直接输入固定值。

#### Scenario: 输入固定值
- **WHEN** 用户在固定值模式下输入文本
- **THEN** 固定值被保存到参数配置中

### Requirement: 请求头参数映射类型
系统必须定义请求头参数映射的数据类型。

#### Scenario: 参数映射数据结构
- **WHEN** 保存请求头参数配置
- **THEN** 每个参数包含id、key、valueType、sourceNodeId、sourceFieldPath、fixedValue字段

### Requirement: HTTP请求执行器支持请求头参数映射
HTTP请求执行器必须支持从参数映射配置构建请求头。

#### Scenario: 构建请求头
- **WHEN** HTTP请求配置了请求头参数映射
- **THEN** 执行器从上游节点输出中获取对应属性值，添加到请求头中

#### Scenario: 属性值解析
- **WHEN** 执行器解析请求头参数映射
- **THEN** 根据valueType决定使用sourceNodeId+sourceFieldPath还是fixedValue

### Requirement: 实时验证功能
系统必须提供请求头参数配置的实时验证功能。

#### Scenario: Key重复验证
- **WHEN** 用户输入的Key与已有Key重复
- **THEN** 显示警告提示"请求头名称重复"

#### Scenario: 必填验证
- **WHEN** 用户尝试保存配置时存在未完成的参数行（Key或Value未填写）
- **THEN** 显示验证错误，阻止保存

## MODIFIED Requirements

### Requirement: HeaderParamMapping类型定义
扩展HeaderParamMapping接口，添加固定值支持。

**原实现：**
```typescript
export interface HeaderParamMapping {
  id: string
  key: string
  value?: string
}
```

**新实现：**
```typescript
export interface HeaderParamMapping {
  id: string
  key: string
  valueType: 'node' | 'fixed'
  sourceNodeId?: string
  sourceFieldPath?: string
  fixedValue?: string
}
```

### Requirement: HTTP请求节点配置Schema
修改HTTP请求节点的配置Schema，添加请求头参数映射字段。

**原实现：**
```typescript
// src/config/nodeConfigSchemas.ts
'http-request': [
  { key: 'method', label: '请求方法', type: 'select', options: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'], required: false },
  { key: 'url', label: 'URL', type: 'url-with-selector', required: false },
  { key: 'body', label: '请求体', type: 'textarea', required: false },
  { key: 'headers', label: '请求头', type: 'textarea', required: false },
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
  { key: 'headers', label: '请求头', type: 'header-params-editor', required: false },
  { key: 'timeout', label: '超时(ms)', type: 'number', required: false }
]
```

## REMOVED Requirements
无移除的需求。

## 后向兼容性
现有使用固定请求头值的工作流应继续正常工作。系统需兼容以下场景：
- 使用旧的headers字段（textarea类型）的工作流
- 使用新的headerParams字段配置的工作流
