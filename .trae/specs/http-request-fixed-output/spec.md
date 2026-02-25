# HTTP请求节点固定输出对象类型配置 Spec

## Why
当前HTTP请求节点的输出结构不够明确，用户在配置下游节点时无法清晰选择输出的具体属性。需要将HTTP请求节点的输出配置为固定的对象类型，包含data、headers、status三个可选择的属性，以便用户在变量选择器中能够准确选择所需的输出字段。

## What Changes
- 配置HTTP请求节点的输出为固定对象类型，包含三个预定义属性
- 将请求结果(data)序列化为字符串类型
- 将请求头(headers)序列化为字符串类型
- 保持状态码(status)为数字类型
- 确保这三个属性在变量选择器中正确暴露和可选

## Impact
- Affected specs: HTTP请求节点输出配置、变量选择器
- Affected code:
  - `src/nodes/output/index.ts` - HTTP请求节点模型定义
  - `src/nodes/executors/index.ts` - HTTP请求节点执行器
  - `src/composables/useUpstreamNodes.ts` - 上游节点属性获取逻辑

## ADDED Requirements

### Requirement: 固定输出属性定义
HTTP请求节点必须具有固定的输出属性结构，包含data、headers、status三个属性。

#### Scenario: 节点创建时输出属性初始化
- **WHEN** 创建HTTP请求节点
- **THEN** 节点自动具有三个预定义的输出属性：
  - `data`: 字符串类型，存储序列化后的请求结果
  - `headers`: 字符串类型，存储序列化后的请求头
  - `status`: 数字类型，存储HTTP状态码

#### Scenario: 输出属性不可编辑
- **WHEN** 用户查看HTTP请求节点的输出配置
- **THEN** 输出属性为固定结构，用户不可添加、删除或修改这些属性

### Requirement: 请求结果序列化
HTTP请求的响应数据必须序列化为字符串类型存储。

#### Scenario: JSON响应序列化
- **WHEN** HTTP请求返回JSON格式的响应数据
- **THEN** data属性存储JSON字符串形式的响应数据

#### Scenario: 非JSON响应序列化
- **WHEN** HTTP请求返回非JSON格式的响应数据（如纯文本、HTML等）
- **THEN** data属性直接存储原始响应文本

### Requirement: 请求头序列化
HTTP响应头必须序列化为JSON字符串类型存储。

#### Scenario: 响应头序列化
- **WHEN** HTTP请求完成并获取响应头
- **THEN** headers属性存储JSON字符串形式的响应头对象

#### Scenario: 响应头格式示例
- **WHEN** 响应头包含 `{"content-type": "application/json", "date": "2024-01-01"}`
- **THEN** headers属性存储为 `'{"content-type":"application/json","date":"2024-01-01"}'`

### Requirement: 状态码保持数字类型
HTTP状态码必须保持为数字类型，不进行序列化。

#### Scenario: 成功响应状态码
- **WHEN** HTTP请求成功返回200状态码
- **THEN** status属性存储数字值 `200`

#### Scenario: 错误响应状态码
- **WHEN** HTTP请求返回404或500等错误状态码
- **THEN** status属性存储对应的数字值

### Requirement: 变量选择器属性暴露
HTTP请求节点的三个输出属性必须在变量选择器中正确显示和可选。

#### Scenario: 上游节点选择
- **WHEN** 用户在下游节点配置中选择上游HTTP请求节点的输出
- **THEN** 变量选择器显示三个可选属性：data、headers、status

#### Scenario: 属性类型显示
- **WHEN** 用户展开HTTP请求节点的属性列表
- **THEN** 每个属性显示正确的类型标识：
  - data 显示为字符串类型
  - headers 显示为字符串类型
  - status 显示为数字类型

## MODIFIED Requirements

### Requirement: HTTP请求节点模型输出属性
修改HTTP请求节点模型，使其具有固定的输出属性定义。

**原实现：**
```typescript
// src/nodes/output/index.ts
getDefaultOutputDataType(): DataType {
  return DataType.OBJECT
}
// 无固定输出属性定义
```

**新实现：**
```typescript
// src/nodes/output/index.ts
getDefaultOutputDataType(): DataType {
  return DataType.OBJECT
}

getOutputProperties(): OutputProperty[] {
  return [
    { id: 'http-data', name: 'data', type: DataType.STRING, required: false },
    { id: 'http-headers', name: 'headers', type: DataType.STRING, required: false },
    { id: 'http-status', name: 'status', type: DataType.NUMBER, required: false }
  ]
}
```

### Requirement: HTTP请求执行器输出格式
修改HTTP请求执行器，将data和headers序列化为字符串。

**原实现：**
```typescript
// src/nodes/executors/index.ts
const result = {
  status: response.status,
  statusText: response.statusText,
  headers: headersObj,  // 对象类型
  data: responseData,   // 可能是对象或字符串
  duration
}
```

**新实现：**
```typescript
// src/nodes/executors/index.ts
const result = {
  data: typeof responseData === 'string' ? responseData : JSON.stringify(responseData),
  headers: JSON.stringify(headersObj),
  status: response.status
}
```

## REMOVED Requirements

### Requirement: 动态输出属性配置
**Reason**: HTTP请求节点的输出结构为固定格式，不需要用户自定义配置
**Migration**: 移除HTTP请求节点的输出属性编辑功能，使用固定属性列表
