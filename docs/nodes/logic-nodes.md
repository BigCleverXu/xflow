# 逻辑节点文档

本文档详细介绍了逻辑节点的功能、配置和使用方法。逻辑节点用于控制流程的执行逻辑，包括条件判断、分支选择和延迟控制。

---

## 目录

- [1. 条件判断节点 (condition-logic)](#1-条件判断节点-condition-logic)
- [2. 开关节点 (switch-logic)](#2-开关节点-switch-logic)
- [3. 延迟节点 (delay-logic)](#3-延迟节点-delay-logic)

---

## 1. 条件判断节点 (condition-logic)

### 节点基本功能描述

条件判断节点用于根据条件表达式的结果选择不同的执行分支。支持两种模式：简单表达式模式和规则配置模式。节点有两个输出端口：true分支（绿色）和false分支（红色）。

该节点是流程控制的核心组件，能够根据数据内容动态决定执行路径，实现复杂的业务逻辑判断。

### 核心参数配置说明

| 参数名 | 类型 | 取值范围 | 默认值 | 说明 |
|--------|------|----------|--------|------|
| condition | string | 有效JavaScript表达式 | "msg.payload" | 条件表达式（简单模式） |
| conditionRules | ConditionRule[] | 规则数组 | [] | 条件规则列表（高级模式） |

#### ConditionRule 接口定义

```typescript
interface ConditionRule {
  id: string                    // 规则唯一标识
  sourceNodeId?: string         // 来源节点ID
  sourceFieldPath?: string      // 来源字段路径
  operator: ConditionOperator   // 比较运算符
  targetType: 'node' | 'fixed'  // 目标类型
  targetNodeId?: string         // 目标节点ID
  targetFieldPath?: string      // 目标字段路径
  fixedValue?: any              // 固定值
  logicRelation?: LogicRelation // 逻辑关系（AND/OR）
}

enum ConditionOperator {
  GT = '>',   LT = '<',   EQ = '==',
  NE = '!=',  GTE = '>=', LTE = '<='
}

type LogicRelation = 'AND' | 'OR'
```

#### 运算符说明

| 运算符 | 含义 | 示例 |
|--------|------|------|
| `>` | 大于 | `value > 100` |
| `<` | 小于 | `value < 50` |
| `==` | 等于 | `status == "success"` |
| `!=` | 不等于 | `status != "error"` |
| `>=` | 大于等于 | `count >= 10` |
| `<=` | 小于等于 | `count <= 100` |

### 输入/输出数据格式规范

#### 输入数据

- **类型**：任意类型
- **说明**：节点接收任意类型的输入数据，根据配置的条件进行判断

#### 输出数据

- **类型**：object

```typescript
{
  condition: string   // 条件描述
  result: boolean     // 判断结果
  payload: any        // 原始输入数据
}
```

#### 端口配置

- **输入锚点**：1个（左侧输入端口）
- **输出锚点**：2个
  - **true端口**（右侧上方，绿色）：条件为真时触发
  - **false端口**（右侧下方，红色）：条件为假时触发

### 典型应用场景示例

#### 场景1：简单条件判断

适用于单一条件的快速判断场景。

```json
{
  "condition": "msg.payload.value > 100"
}
```

**输入数据**：
```json
{ "value": 150 }
```

**执行结果**：走 true 分支

**输出数据**：
```json
{
  "condition": "msg.payload.value > 100",
  "result": true,
  "payload": { "value": 150 }
}
```

---

#### 场景2：多规则组合（AND逻辑）

适用于需要同时满足多个条件的场景，如环境监测、安全检查等。

```json
{
  "conditionRules": [
    {
      "id": "rule1",
      "sourceFieldPath": "temperature",
      "operator": ">",
      "targetType": "fixed",
      "fixedValue": 30
    },
    {
      "id": "rule2",
      "sourceFieldPath": "humidity",
      "operator": "<",
      "targetType": "fixed",
      "fixedValue": 50,
      "logicRelation": "AND"
    }
  ]
}
```

**逻辑说明**：温度 > 30 且 湿度 < 50 时走 true 分支

**输入数据**：
```json
{
  "temperature": 35,
  "humidity": 40
}
```

**执行结果**：走 true 分支（两个条件都满足）

---

#### 场景3：多规则组合（OR逻辑）

适用于满足任一条件即可的场景，如异常检测、多状态判断等。

```json
{
  "conditionRules": [
    {
      "id": "rule1",
      "sourceFieldPath": "status",
      "operator": "==",
      "targetType": "fixed",
      "fixedValue": "error"
    },
    {
      "id": "rule2",
      "sourceFieldPath": "status",
      "operator": "==",
      "targetType": "fixed",
      "fixedValue": "warning",
      "logicRelation": "OR"
    }
  ]
}
```

**逻辑说明**：状态为 error 或 warning 时走 true 分支

**输入数据**：
```json
{ "status": "warning" }
```

**执行结果**：走 true 分支（满足第二个条件）

---

#### 场景4：跨节点数据比较

适用于需要比较不同节点输出数据的场景。

```json
{
  "conditionRules": [
    {
      "id": "rule1",
      "sourceNodeId": "node-001",
      "sourceFieldPath": "currentValue",
      "operator": ">",
      "targetType": "node",
      "targetNodeId": "node-002",
      "targetFieldPath": "threshold"
    }
  ]
}
```

**逻辑说明**：比较 node-001 的 currentValue 是否大于 node-002 的 threshold

### 使用注意事项及限制条件

1. **规则评估顺序**：规则按顺序左结合评估，即从第一条规则开始依次计算
2. **首条规则配置**：第一条规则不需要配置 `logicRelation` 字段
3. **跨节点数据比较**：支持通过 `sourceNodeId` 和 `targetNodeId` 引用其他节点的数据
4. **表达式安全性**：表达式模式使用 `new Function` 执行，请注意代码安全性，避免执行不可信的表达式
5. **分支连接要求**：两个分支必须至少连接一个下游节点，否则流程可能无法正常执行
6. **数据类型兼容**：比较运算时注意数据类型的一致性，避免类型转换导致的意外结果

### 与其他节点的兼容性说明

| 兼容性项目 | 说明 |
|------------|------|
| 可连接节点 | 所有节点类型 |
| 输出数据类型 | DataType.ANY |
| 连接数量 | 可连接多个下游节点（每个分支） |
| 上游连接 | 可接收任意数量上游节点的输出 |

---

## 2. 开关节点 (switch-logic)

### 节点基本功能描述

开关节点根据属性值进行多路分支选择，类似于编程语言中的 switch-case 语句。根据属性值匹配不同的输出路径，实现数据的分发和路由功能。

该节点适用于需要根据数据状态、类型或其他属性值进行多路分发的场景，可以大幅简化复杂的条件判断流程。

### 核心参数配置说明

| 参数名 | 类型 | 取值范围 | 默认值 | 说明 |
|--------|------|----------|--------|------|
| switchRules | SwitchRuleItem[] | 规则项数组 | [] | 条件规则列表 |
| switchRulesLogic | LogicRelation | "AND" \| "OR" | "OR" | 顶层规则项之间的逻辑关系 |

#### SwitchRule 接口定义

```typescript
interface SwitchRule {
  id: string                    // 规则唯一标识
  label: string                 // 规则标签（显示名称）
  sourceNodeId?: string         // 来源节点ID
  sourceFieldPath?: string      // 来源字段路径
  operator: SwitchOperator      // 比较运算符
  targetType: 'node' | 'fixed'  // 目标类型
  targetNodeId?: string         // 目标节点ID
  targetFieldPath?: string      // 目标字段路径
  fixedValue?: any              // 固定值
}

enum SwitchOperator {
  EQ = '==',           NE = '!=',
  GT = '>',            LT = '<',
  GTE = '>=',          LTE = '<=',
  CONTAINS = 'contains',
  NOT_CONTAINS = 'not_contains',
  IS_EMPTY = 'is_empty',
  IS_NOT_EMPTY = 'is_not_empty',
  REGEX = 'regex'
}
```

#### SwitchConditionGroup 接口定义

```typescript
interface SwitchConditionGroup {
  id: string                    // 条件组唯一标识
  logic: LogicRelation          // 条件组内部逻辑关系（AND/OR）
  rules: SwitchRule[]           // 条件组内的条件规则列表
}

type LogicRelation = 'AND' | 'OR'
```

**注意**：条件组内部只能添加条件（SwitchRule），不能再嵌套条件组。

#### SwitchRulesConfig 接口定义

```typescript
interface SwitchRulesConfig {
  rules: SwitchRuleItem[]       // 规则项列表（条件或条件组）
  logic?: LogicRelation         // 顶层规则项之间的逻辑关系（AND/OR）
}

type SwitchRuleItem = SwitchRule | SwitchConditionGroup
```

**配置说明**：
- `rules`：包含条件规则或条件组的数组
- `logic`：顶层规则项之间的逻辑关系，默认为 OR
- 顶层可以有多个条件或条件组，它们之间通过 `logic` 字段组合

### 输入/输出数据格式规范

#### 输入数据

- **类型**：任意类型
- **说明**：节点接收任意类型的输入数据，根据配置的条件进行路由

#### 输出数据

- **类型**：object

```typescript
{
  matchedIndex: number   // 匹配的条件索引（-1 表示默认端口）
  matchedRule: SwitchRuleItem | null  // 匹配的规则项
  payload: any           // 原始输入数据
}
```

#### 端口配置

- **输入锚点**：1个（左侧输入端口）
- **输出锚点**：根据配置动态生成（每个启用的条件对应一个输出端口，末尾为默认端口）

### 典型应用场景示例

#### 场景1：简单条件路由

根据单一条件进行路由选择。

```json
{
  "switchRules": [
    {
      "id": "rule-1",
      "label": "等于成功",
      "operator": "==",
      "targetType": "fixed",
      "fixedValue": "success"
    },
    {
      "id": "rule-2",
      "label": "等于错误",
      "operator": "==",
      "targetType": "fixed",
      "fixedValue": "error"
    }
  ],
  "switchRulesLogic": "OR"
}
```

**输入数据**：
```json
{
  "status": "success",
  "data": { "id": 123, "name": "test" }
}
```

**执行结果**：匹配第一个条件，从对应输出端口输出

---

#### 场景2：条件组（AND逻辑）

使用条件组实现多个条件必须同时满足的场景。

```json
{
  "switchRules": [
    {
      "id": "group-1",
      "logic": "AND",
      "rules": [
        {
          "id": "rule-1",
          "label": "温度大于30",
          "sourceFieldPath": "temperature",
          "operator": ">",
          "targetType": "fixed",
          "fixedValue": 30
        },
        {
          "id": "rule-2",
          "label": "湿度小于50",
          "sourceFieldPath": "humidity",
          "operator": "<",
          "targetType": "fixed",
          "fixedValue": 50
        }
      ]
    }
  ]
}
```

**逻辑说明**：温度 > 30 且 湿度 < 50 时匹配

**输入数据**：
```json
{
  "temperature": 35,
  "humidity": 40
}
```

**执行结果**：匹配条件组，从对应输出端口输出

---

#### 场景3：多个条件组组合（顶层OR逻辑）

多个条件组之间使用 OR 逻辑，任一条件组匹配即可。

```json
{
  "switchRules": [
    {
      "id": "group-1",
      "logic": "AND",
      "rules": [
        {
          "id": "rule-1",
          "label": "大于5",
          "operator": ">",
          "targetType": "fixed",
          "fixedValue": 5
        },
        {
          "id": "rule-2",
          "label": "小于15",
          "operator": "<",
          "targetType": "fixed",
          "fixedValue": 15
        }
      ]
    },
    {
      "id": "group-2",
      "logic": "OR",
      "rules": [
        {
          "id": "rule-3",
          "label": "等于100",
          "operator": "==",
          "targetType": "fixed",
          "fixedValue": 100
        },
        {
          "id": "rule-4",
          "label": "等于200",
          "operator": "==",
          "targetType": "fixed",
          "fixedValue": 200
        }
      ]
    }
  ],
  "switchRulesLogic": "OR"
}
```

**逻辑说明**：
- 条件组1：(值 > 5 AND 值 < 15)
- 条件组2：(值 == 100 OR 值 == 200)
- 顶层逻辑：条件组1 OR 条件组2

**输入数据**：`10`

**执行结果**：匹配条件组1，从对应输出端口输出

---

#### 场景4：多个条件组组合（顶层AND逻辑）

多个条件组之间使用 AND 逻辑，所有条件组都必须匹配。

```json
{
  "switchRules": [
    {
      "id": "group-1",
      "logic": "AND",
      "rules": [
        {
          "id": "rule-1",
          "label": "大于5",
          "operator": ">",
          "targetType": "fixed",
          "fixedValue": 5
        },
        {
          "id": "rule-2",
          "label": "小于15",
          "operator": "<",
          "targetType": "fixed",
          "fixedValue": 15
        }
      ]
    },
    {
      "id": "group-2",
      "logic": "OR",
      "rules": [
        {
          "id": "rule-3",
          "label": "等于10",
          "operator": "==",
          "targetType": "fixed",
          "fixedValue": 10
        },
        {
          "id": "rule-4",
          "label": "等于12",
          "operator": "==",
          "targetType": "fixed",
          "fixedValue": 12
        }
      ]
    }
  ],
  "switchRulesLogic": "AND"
}
```

**逻辑说明**：
- 条件组1：(值 > 5 AND 值 < 15)
- 条件组2：(值 == 10 OR 值 == 12)
- 顶层逻辑：条件组1 AND 条件组2

**输入数据**：`10`

**执行结果**：两个条件组都匹配，从对应输出端口输出

### 使用注意事项及限制条件

1. **条件组结构**：条件组内部只能添加条件（SwitchRule），不能再嵌套条件组
2. **顶层逻辑关系**：多个顶层规则项（条件或条件组）之间通过 `switchRulesLogic` 字段配置逻辑关系
3. **默认输出端口**：所有条件都不满足时，数据从默认端口输出
4. **运算符选择**：根据数据类型选择合适的运算符，注意 `IS_EMPTY` 和 `IS_NOT_EMPTY` 不需要目标值
5. **数据类型一致性**：比较时注意数据类型的一致性，避免类型转换导致的意外结果
6. **跨节点数据引用**：可通过 `sourceNodeId` 和 `targetNodeId` 引用其他节点的输出数据进行比较

### 与其他节点的兼容性说明

| 兼容性项目 | 说明 |
|------------|------|
| 可连接节点 | 所有节点类型 |
| 输出数据类型 | DataType.ANY |
| 连接数量 | 根据分支数量连接 |
| 上游连接 | 可接收任意数量上游节点的输出 |

---

## 3. 延迟节点 (delay-logic)

### 节点基本功能描述

延迟节点用于在流程执行中引入时间延迟，常用于限流、等待外部资源或模拟延迟场景。该节点会透传输入数据，仅在时间维度上控制执行节奏。

延迟节点是流程控制的重要工具，能够有效管理执行时序，防止资源过载，并为异步操作提供等待时间。

### 核心参数配置说明

| 参数名 | 类型 | 取值范围 | 默认值 | 说明 |
|--------|------|----------|--------|------|
| timeout | number | >= 0（毫秒） | 1000 | 延迟时间 |
| units | string | "milliseconds" \| "seconds" \| "minutes" | "milliseconds" | 时间单位 |

#### 时间单位转换规则

| 单位 | 转换公式 | 示例 |
|------|----------|------|
| milliseconds | timeout 值直接使用 | timeout: 500 -> 500ms |
| seconds | timeout * 1000 | timeout: 5 -> 5000ms |
| minutes | timeout * 60000 | timeout: 2 -> 120000ms |

### 输入/输出数据格式规范

#### 输入数据

- **类型**：任意类型
- **说明**：节点接收任意类型的输入数据

#### 输出数据

- **类型**：与输入相同（透传数据）
- **说明**：延迟结束后，原样输出输入数据，不进行任何修改

#### 端口配置

- **输入锚点**：1个（左侧输入端口）
- **输出锚点**：1个（右侧输出端口）

### 典型应用场景示例

#### 场景1：API限流

控制API调用频率，防止请求过于频繁。

```json
{
  "timeout": 100,
  "units": "milliseconds"
}
```

**应用说明**：每次请求间隔100毫秒，实现简单的限流控制

**流程示例**：
```
[HTTP请求] -> [延迟节点(100ms)] -> [数据处理] -> [响应输出]
```

---

#### 场景2：等待外部服务

等待外部服务初始化或资源准备完成。

```json
{
  "timeout": 5,
  "units": "seconds"
}
```

**应用说明**：等待5秒后继续执行，适用于需要等待外部服务就绪的场景

**流程示例**：
```
[启动服务] -> [延迟节点(5s)] -> [检查服务状态] -> [开始处理]
```

---

#### 场景3：批量处理间隔

在批量数据处理中添加间隔，避免资源过载。

```json
{
  "timeout": 1,
  "units": "minutes"
}
```

**应用说明**：每分钟处理一批数据，适用于定时批量任务

**流程示例**：
```
[获取数据批次] -> [延迟节点(1min)] -> [处理批次] -> [保存结果]
```

---

#### 场景4：模拟网络延迟

在测试环境中模拟真实网络延迟。

```json
{
  "timeout": 200,
  "units": "milliseconds"
}
```

**应用说明**：模拟200毫秒的网络延迟，用于前端性能测试或用户体验优化

---

#### 场景5：重试间隔

在失败重试逻辑中添加延迟。

```json
{
  "timeout": 3,
  "units": "seconds"
}
```

**应用说明**：失败后等待3秒再重试，避免立即重试导致的资源浪费

**流程示例**：
```
[执行操作] -> [条件判断] -> [失败分支] -> [延迟节点(3s)] -> [重试]
```

### 使用注意事项及限制条件

1. **流程阻塞**：延迟期间流程会阻塞，后续节点需要等待延迟结束才能执行
2. **执行时间影响**：大量延迟节点会影响整体流程执行时间，请合理规划延迟时长
3. **中断处理**：流程停止时延迟会被中断，未完成的延迟操作将不会继续执行
4. **超时限制**：建议延迟时间不超过流程超时限制，避免流程被强制终止
5. **并发考虑**：在高并发场景下使用延迟节点时，注意系统资源占用
6. **精确度说明**：延迟时间的精确度受JavaScript运行时环境影响，可能存在微小偏差

### 与其他节点的兼容性说明

| 兼容性项目 | 说明 |
|------------|------|
| 可连接节点 | 所有节点类型 |
| 输出数据类型 | DataType.ANY（透传） |
| 连接数量 | 可连接多个上游和下游节点 |
| 数据处理 | 不修改数据内容，仅控制时序 |

---

## 最佳实践建议

### 条件判断节点

1. **优先使用规则配置模式**：相比表达式模式，规则配置模式更安全、更易维护
2. **合理组织规则顺序**：将最可能满足的条件放在前面，提高执行效率
3. **添加注释说明**：为复杂的条件规则添加注释，便于后续维护

### 开关节点

1. **完善 default 分支**：确保所有可能的情况都有对应的处理路径
2. **统一值类型**：保持属性值类型的一致性，避免类型转换问题
3. **合理设计分支**：避免创建过多的分支，保持流程清晰

### 延迟节点

1. **选择合适的时间单位**：根据实际需求选择最直观的时间单位
2. **避免过长的延迟**：长时间延迟会占用系统资源，考虑使用定时任务替代
3. **添加日志记录**：在延迟前后添加日志，便于调试和监控

---

## 常见问题解答

### Q1: 条件判断节点的表达式模式有什么安全风险？

表达式模式使用 `new Function` 动态执行JavaScript代码，如果表达式来自不可信的来源，可能导致代码注入攻击。建议：
- 仅使用可信的表达式
- 优先使用规则配置模式
- 对用户输入的表达式进行严格验证

### Q2: 开关节点如何处理数字类型的匹配？

开关节点使用严格相等（`===`）进行匹配，数字和字符串不会自动转换。确保 `cases` 配置中的值类型与实际属性值类型一致：

```json
// 正确：数字类型
{ "cases": "{\"1\": \"port1\", \"2\": \"port2\"}" }

// 错误：字符串类型（如果属性值是数字）
{ "cases": "{\"'1'\": \"port1\", \"'2'\": \"port2\"}" }
```

### Q3: 延迟节点会影响整个流程的性能吗？

延迟节点会阻塞当前流程分支的执行，但不会影响其他并行分支。建议：
- 将延迟操作放在独立的分支中
- 使用异步处理模式减少阻塞影响
- 对于长时间等待，考虑使用消息队列或定时任务

---

## 版本历史

| 版本 | 日期 | 变更说明 |
|------|------|----------|
| 1.0.0 | 2026-02-18 | 初始版本，包含条件判断、开关、延迟三个节点 |
