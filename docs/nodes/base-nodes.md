# 基础节点文档

本文档详细介绍了流程编辑器中的基础节点类型，包括开始节点和结束节点。这些节点是构建流程的基础组件。

---

## 1. 开始节点 (start-node)

### 节点基本功能描述

开始节点是流程的起点，用于定义流程的输入变量和初始数据。每个流程必须有且仅有一个开始节点，该节点不可删除。

开始节点作为整个流程的数据入口，负责：
- 定义流程所需的输入参数结构
- 初始化流程运行时的上下文数据
- 验证必填参数的完整性
- 为下游节点提供标准化的数据格式

### 核心参数配置说明

| 参数名 | 类型 | 取值范围 | 默认值 | 说明 |
|--------|------|----------|--------|------|
| text | string | 任意字符串 | "开始" | 节点显示名称 |
| inputVariables | InputVariable[] | 数组 | [] | 输入变量列表 |

#### InputVariable 接口定义

```typescript
interface InputVariable {
  id: string           // 变量唯一标识
  name: string         // 变量名称
  type: DataType       // 数据类型
  required?: boolean   // 是否必填
  isFixedValue?: boolean // 是否固定值
  fixedValue?: any     // 固定值
  sourceNodeId?: string // 来源节点ID
  sourceFieldPath?: string // 来源字段路径
  value?: any          // 变量值
  children?: InputVariable[] // 子变量（用于嵌套对象）
}
```

#### DataType 枚举类型

```typescript
enum DataType {
  STRING = 'string',
  NUMBER = 'number',
  BOOLEAN = 'boolean',
  OBJECT = 'object',
  ARRAY = 'array',
  ANY = 'any'
}
```

#### 参数详细说明

**text**
- 节点在画布上显示的名称
- 建议使用简洁明了的命名，便于理解流程用途
- 示例：`"开始"`, `"数据输入"`, `"流程入口"`

**inputVariables**
- 定义流程启动时需要传入的变量集合
- 支持多种数据类型：字符串、数字、布尔值、对象、数组
- 支持嵌套结构，可定义复杂的对象层级
- 支持固定值配置，用于初始化常量数据

### 输入/输出数据格式规范

#### 输入
- **类型**：无
- **说明**：作为流程起点，开始节点不接收任何输入数据

#### 输出
- **类型**：object
- **说明**：根据 inputVariables 配置构建输出对象
- **格式**：
  ```json
  {
    "变量名1": 变量值1,
    "变量名2": 变量值2,
    ...
  }
  ```

#### 端口配置
- **输入锚点**：无（左侧无输入端口）
- **输出锚点**：1个（右侧输出端口）

### 典型应用场景示例

#### 场景1：定义流程输入参数

当流程需要外部传入参数时，通过开始节点定义输入变量结构：

```json
{
  "text": "开始",
  "inputVariables": [
    {
      "id": "var1",
      "name": "userId",
      "type": "string",
      "required": true
    },
    {
      "id": "var2",
      "name": "amount",
      "type": "number",
      "required": true
    }
  ]
}
```

**输出结果**：
```json
{
  "userId": "user_12345",
  "amount": 100.50
}
```

#### 场景2：使用固定值初始化数据

当流程需要预设配置或常量数据时：

```json
{
  "text": "开始",
  "inputVariables": [
    {
      "id": "var1",
      "name": "config",
      "type": "object",
      "isFixedValue": true,
      "fixedValue": {
        "timeout": 5000,
        "retryCount": 3,
        "apiEndpoint": "https://api.example.com"
      }
    }
  ]
}
```

**输出结果**：
```json
{
  "config": {
    "timeout": 5000,
    "retryCount": 3,
    "apiEndpoint": "https://api.example.com"
  }
}
```

#### 场景3：嵌套对象结构

定义复杂的嵌套数据结构：

```json
{
  "text": "开始",
  "inputVariables": [
    {
      "id": "var1",
      "name": "user",
      "type": "object",
      "required": true,
      "children": [
        {
          "id": "var1_1",
          "name": "profile",
          "type": "object",
          "children": [
            {
              "id": "var1_1_1",
              "name": "name",
              "type": "string",
              "required": true
            },
            {
              "id": "var1_1_2",
              "name": "age",
              "type": "number"
            }
          ]
        }
      ]
    }
  ]
}
```

**输出结果**：
```json
{
  "user": {
    "profile": {
      "name": "张三",
      "age": 28
    }
  }
}
```

#### 场景4：混合配置

同时使用动态输入和固定值：

```json
{
  "text": "开始",
  "inputVariables": [
    {
      "id": "var1",
      "name": "userId",
      "type": "string",
      "required": true
    },
    {
      "id": "var2",
      "name": "requestId",
      "type": "string",
      "isFixedValue": true,
      "fixedValue": "req_auto_generated"
    },
    {
      "id": "var3",
      "name": "options",
      "type": "object",
      "isFixedValue": true,
      "fixedValue": {
        "debug": false,
        "logLevel": "info"
      }
    }
  ]
}
```

### 使用注意事项及限制条件

1. **节点不可删除**
   - 开始节点的 `isDeletable` 属性为 `false`
   - 每个流程必须有且仅有一个开始节点
   - 尝试删除开始节点将被系统阻止

2. **必填变量验证**
   - 当变量设置 `required: true` 时，必须在流程启动时提供值
   - 必填变量未填值时，节点执行将失败并返回错误信息
   - 建议为必填变量提供清晰的命名和描述

3. **数据类型转换**
   - Object 类型变量会尝试 JSON 解析字符串输入
   - Array 类型变量会尝试 JSON 解析字符串输入
   - Number 类型变量会自动转换为数值类型
   - 转换失败时将保留原始值或返回错误

4. **固定值优先级**
   - 当 `isFixedValue: true` 时，`fixedValue` 将覆盖任何外部输入
   - 固定值适用于配置常量、环境变量等场景
   - 固定值不会在流程执行时被修改

5. **变量命名规范**
   - 建议使用驼峰命名法（camelCase）
   - 避免使用特殊字符和空格
   - 变量名应具有描述性，便于理解用途

### 与其他节点的兼容性说明

| 兼容性项 | 说明 |
|---------|------|
| 可连接节点 | 所有具有输入端口的节点 |
| 输出数据类型 | DataType.ANY（根据配置动态确定） |
| 连接数量 | 可连接多个下游节点 |
| 支持的下游节点类型 | HTTP请求、条件判断、数据处理、代码执行等所有节点类型 |

#### 连接示例

```
[开始节点] --> [HTTP请求节点]
           --> [条件判断节点]
           --> [数据处理节点]
```

---

## 2. 结束节点 (end-node)

### 节点基本功能描述

结束节点是流程的终点，用于定义流程的输出格式。每个流程可以有多个结束节点，用于不同的结束分支。

结束节点作为整个流程的数据出口，负责：
- 定义流程最终输出的格式
- 标记流程执行的完成状态
- 控制输出数据的呈现方式
- 支持多种输出格式适配不同场景

### 核心参数配置说明

| 参数名 | 类型 | 取值范围 | 默认值 | 说明 |
|--------|------|----------|--------|------|
| text | string | 任意字符串 | "结束" | 节点显示名称 |
| outputFormat | string | "json" \| "text" | "json" | 输出格式 |

#### 参数详细说明

**text**
- 节点在画布上显示的名称
- 可根据流程分支用途命名
- 示例：`"成功结束"`, `"失败结束"`, `"返回结果"`

**outputFormat**
- 定义流程最终输出的数据格式
- 支持两种格式：
  - `json`：JSON 格式输出，保留数据结构
  - `text`：文本格式输出，转换为字符串

### 输入/输出数据格式规范

#### 输入
- **类型**：任意类型（DataType.ANY）
- **说明**：接收上游节点的输出数据，无类型限制

#### 输出
- **类型**：与输入相同（透传数据）
- **说明**：根据 outputFormat 配置进行格式转换后输出

#### 端口配置
- **输入锚点**：1个（左侧输入端口）
- **输出锚点**：无（作为流程终点）

### 典型应用场景示例

#### 场景1：JSON格式输出

当流程需要返回结构化数据时：

```json
{
  "text": "结束",
  "outputFormat": "json"
}
```

**输入数据**：
```json
{
  "result": "success",
  "data": {
    "userId": "user_12345",
    "userName": "张三"
  },
  "timestamp": 1708234567890
}
```

**输出结果**：
```json
{
  "result": "success",
  "data": {
    "userId": "user_12345",
    "userName": "张三"
  },
  "timestamp": 1708234567890
}
```

#### 场景2：文本格式输出

当流程需要返回简单文本结果时：

```json
{
  "text": "结束",
  "outputFormat": "text"
}
```

**输入数据**：
```json
{
  "message": "操作成功"
}
```

**输出结果**：
```text
操作成功
```

#### 场景3：多结束节点分支

在条件判断流程中使用不同的结束节点：

```json
// 成功分支结束节点
{
  "text": "成功结束",
  "outputFormat": "json"
}

// 失败分支结束节点
{
  "text": "失败结束",
  "outputFormat": "json"
}
```

**流程结构**：
```
[开始节点] --> [条件判断节点] --> [成功结束节点]
                              --> [失败结束节点]
```

#### 场景4：错误处理输出

用于异常处理分支的结束节点：

```json
{
  "text": "错误结束",
  "outputFormat": "json"
}
```

**输入数据（来自错误处理节点）**：
```json
{
  "error": true,
  "errorCode": "ERR_001",
  "errorMessage": "用户不存在",
  "timestamp": 1708234567890
}
```

**输出结果**：
```json
{
  "error": true,
  "errorCode": "ERR_001",
  "errorMessage": "用户不存在",
  "timestamp": 1708234567890
}
```

### 使用注意事项及限制条件

1. **节点不可删除**
   - 结束节点的 `isDeletable` 属性为 `false`
   - 结束节点是流程的必要组成部分
   - 即使流程有多个结束节点，每个都不可单独删除

2. **输出格式转换**
   - 输出格式为 `json` 时，会尝试 `JSON.stringify` 转换
   - 输出格式为 `text` 时，会使用 `String()` 函数转换
   - 转换失败时将返回原始数据的字符串表示

3. **执行终止**
   - 结束节点后的节点将不会被执行
   - 流程到达结束节点即视为完成
   - 不建议在结束节点后连接其他节点

4. **多结束节点管理**
   - 一个流程可以有多个结束节点
   - 不同结束节点可用于不同的业务分支
   - 建议为每个结束节点使用清晰的命名以区分用途

5. **数据透传**
   - 结束节点不会修改输入数据的内容
   - 仅进行格式转换，不改变数据结构
   - 原始数据将完整传递给输出

### 与其他节点的兼容性说明

| 兼容性项 | 说明 |
|---------|------|
| 可连接节点 | 所有具有输出端口的节点 |
| 输入数据类型 | DataType.ANY（接受任意类型） |
| 连接数量 | 只能有一个上游节点连接 |
| 支持的上游节点类型 | HTTP请求、条件判断、数据处理、代码执行等所有节点类型 |

#### 连接示例

```
[数据处理节点] --> [结束节点]
```

#### 多分支结束示例

```
                    --> [成功结束节点]
[开始] --> [条件判断] --> [处理节点] --> [结束节点]
                    --> [失败结束节点]
```

---

## 节点组合使用最佳实践

### 完整流程示例

以下是一个完整的用户注册流程示例，展示开始节点和结束节点的配合使用：

```
[开始节点]
    |
    | 输入: { username, email, password }
    v
[数据验证节点]
    |
    v
[条件判断节点]
    |
    +-- 验证通过 --> [数据库写入节点] --> [成功结束节点]
    |                                           |
    |                                           | 输出: { success: true, userId: "..." }
    |                                           v
    +-- 验证失败 --> [失败结束节点]
                        |
                        | 输出: { success: false, error: "..." }
                        v
```

### 开始节点配置

```json
{
  "text": "用户注册入口",
  "inputVariables": [
    {
      "id": "var1",
      "name": "username",
      "type": "string",
      "required": true
    },
    {
      "id": "var2",
      "name": "email",
      "type": "string",
      "required": true
    },
    {
      "id": "var3",
      "name": "password",
      "type": "string",
      "required": true
    }
  ]
}
```

### 成功结束节点配置

```json
{
  "text": "注册成功",
  "outputFormat": "json"
}
```

### 失败结束节点配置

```json
{
  "text": "注册失败",
  "outputFormat": "json"
}
```

---

## 常见问题与解决方案

### Q1: 开始节点可以删除吗？

**A**: 不可以。开始节点是流程的必要组成部分，每个流程必须有且仅有一个开始节点。系统会阻止删除操作。

### Q2: 一个流程可以有多个开始节点吗？

**A**: 不可以。每个流程只能有一个开始节点。如果需要多个数据入口，建议使用条件判断节点或合并节点来处理不同的输入场景。

### Q3: 结束节点可以有多个吗？

**A**: 可以。一个流程可以有多个结束节点，用于不同的业务分支。例如，成功分支和失败分支可以使用不同的结束节点。

### Q4: 结束节点后可以连接其他节点吗？

**A**: 技术上可以连接，但不推荐。结束节点标记流程的终点，其后连接的节点不会被执行。

### Q5: 如何处理复杂的嵌套数据结构？

**A**: 使用开始节点的 `children` 属性定义嵌套结构。支持多层嵌套，可以构建任意复杂的数据对象。

### Q6: 固定值和动态输入可以混合使用吗？

**A**: 可以。在 `inputVariables` 数组中，可以同时包含固定值变量（`isFixedValue: true`）和动态输入变量。

---

## 版本历史

| 版本 | 日期 | 变更说明 |
|------|------|----------|
| 1.0.0 | 2024-02-18 | 初始版本，包含开始节点和结束节点文档 |

---

## 相关文档

- [节点通用属性说明](./node-common-properties.md)
- [数据类型定义](./data-types.md)
- [流程设计最佳实践](./flow-best-practices.md)
