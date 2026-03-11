# 工作流系统 API 接口文档

## 目录

- [1. 工作流基础信息 API](#1-工作流基础信息-api-workflow)
- [2. 工作流版本 API](#2-工作流版本-api-workflowversion)
- [3. 工作流快照 API](#3-工作流快照-api-workflowsnapshot)
- [4. 工作流节点 API](#4-工作流节点-api-workflownode)
- [5. 工作流执行实例 API](#5-工作流执行实例-api-workflowexecution)
- [6. 工作流执行日志 API](#6-工作流执行日志-api-workflowexecutionlog)
- [7. 工作流状态流转 API](#7-工作流状态流转-api-workflowstatushistory)
- [DTO 定义](#dto-定义)
- [枚举定义](#枚举定义)

---

## 1. 工作流基础信息 API (Workflow)

基础路径: `/workflow`

| 方法   | 路径                                         | 描述                     | 请求体                                      | 响应                        |
| ------ | -------------------------------------------- | ------------------------ | ------------------------------------------- | --------------------------- |
| POST   | /workflow                                    | 创建工作流               | CreateWorkflowDto                           | Workflow                    |
| GET    | /workflow                                    | 查询工作流列表           | Query: page, limit, status, creatorId, name | PaginatedResult\<Workflow\> |
| GET    | /workflow/:id                                | 查询单个工作流           | -                                           | Workflow                    |
| PATCH  | /workflow/:id                                | 更新工作流               | UpdateWorkflowDto                           | Workflow                    |
| DELETE | /workflow/:id                                | 删除工作流               | -                                           | void                        |
| POST   | /workflow/:id/publish                        | 发布工作流               | { userId, userName }                        | Workflow                    |
| POST   | /workflow/instance/:instanceId/execute       | 通过实例ID执行工作流     | ExecuteWorkflowDto                          | ExecuteWorkflowResponseDto  |
| GET    | /workflow/instance/:instanceId/execution-info | 通过实例ID获取执行信息   | -                                           | ExecutionInfoResult         |

### 接口详情

#### POST /workflow

创建新的工作流。

**请求体:**

```json
{
  "name": "工作流名称",
  "description": "工作流描述",
  "creatorId": "用户ID",
  "creatorName": "用户名称"
}
```

**响应:**

```json
{
  "id": "uuid-string",
  "name": "工作流名称",
  "description": "工作流描述",
  "status": "draft",
  "currentVersion": 1,
  "creatorId": "用户ID",
  "creatorName": "用户名称",
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

#### GET /workflow

查询工作流列表，支持分页和筛选。

**查询参数:**
| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| page | number | 否 | 页码，默认 1 |
| limit | number | 否 | 每页数量，默认 10 |
| status | string | 否 | 状态筛选: draft, published |
| creatorId | string | 否 | 创建者ID筛选 |
| name | string | 否 | 名称模糊搜索 |

**响应:**

```json
{
  "items": [...],
  "total": 100,
  "page": 1,
  "limit": 10
}
```

#### POST /workflow/:id/publish

发布工作流，将状态从 draft 变更为 published。

**路径参数:**
| 参数 | 类型 | 描述 |
|------|------|------|
| id | string | 工作流ID |

**查询参数:**
| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| versionNumber | number | 否 | 要发布的版本号，不传则发布当前最新版本 |

**请求体:**

```json
{
  "userId": "操作用户ID",
  "userName": "操作用户名称"
}
```

#### POST /workflow/instance/:instanceId/execute

通过工作流实例ID执行工作流。

**路径参数:**
| 参数 | 类型 | 描述 |
|------|------|------|
| instanceId | string | 工作流实例ID |

**请求体:**

```json
{
  "input": {
    "key": "value"
  }
}
```

**响应:**

```json
{
  "executionId": "执行ID",
  "status": "running"
}
```

#### GET /workflow/instance/:instanceId/execution-info

通过工作流实例ID获取执行信息。

**路径参数:**
| 参数 | 类型 | 描述 |
|------|------|------|
| instanceId | string | 工作流实例ID |

**响应:**

```json
{
  "workflowId": "工作流ID",
  "status": "published",
  "currentVersion": 1,
  "executionCount": 10
}
```

---

## 2. 工作流版本 API (WorkflowVersion)

基础路径: `/workflow-version`

| 方法 | 路径                                                  | 描述         | 请求体                   | 响应              |
| ---- | ----------------------------------------------------- | ------------ | ------------------------ | ----------------- |
| POST | /workflow-version/:workflowId                         | 创建新版本   | CreateWorkflowVersionDto | WorkflowVersion   |
| GET  | /workflow-version/workflow/:workflowId                | 查询版本列表 | -                        | WorkflowVersion[] |
| GET  | /workflow-version/:id                                 | 查询单个版本 | -                        | WorkflowVersion   |
| GET  | /workflow-version/workflow/:workflowId/latest         | 查询最新版本 | -                        | WorkflowVersion   |
| POST | /workflow-version/rollback/:workflowId/:versionNumber | 版本回溯     | -                        | Workflow          |

### 接口详情

#### POST /workflow-version/:workflowId

为指定工作流创建新版本。

**请求体:**

```json
{
  "workflowId": "工作流ID",
  "versionNumber": 2,
  "description": "版本描述",
  "creatorId": "创建者ID",
  "creatorName": "创建者名称"
}
```

**响应:**

```json
{
  "id": "uuid-string",
  "workflowId": "工作流ID",
  "versionNumber": 2,
  "description": "版本描述",
  "creatorId": "创建者ID",
  "creatorName": "创建者名称",
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

#### POST /workflow-version/rollback/:workflowId/:versionNumber

将工作流回溯到指定版本。

**路径参数:**
| 参数 | 类型 | 描述 |
|------|------|------|
| workflowId | string | 工作流ID |
| versionNumber | number | 目标版本号 |

---

## 3. 工作流快照 API (WorkflowSnapshot)

基础路径: `/workflow-snapshot`

| 方法 | 路径                                    | 描述               | 请求体                    | 响应                  |
| ---- | --------------------------------------- | ------------------ | ------------------------- | --------------------- |
| POST | /workflow-snapshot                      | 创建快照           | CreateWorkflowSnapshotDto | WorkflowSnapshot      |
| GET  | /workflow-snapshot/version/:versionId   | 查询版本快照       | -                         | WorkflowSnapshot      |
| GET  | /workflow-snapshot/workflow/:workflowId | 查询工作流快照列表 | -                         | WorkflowSnapshot[]    |
| GET  | /workflow-snapshot/:id                  | 查询单个快照       | -                         | WorkflowSnapshot      |
| GET  | /workflow-snapshot/restore/:versionId   | 恢复快照           | -                         | Record\<string, any\> |

### 接口详情

#### POST /workflow-snapshot

创建工作流快照。

**请求体:**

```json
{
  "versionId": "版本ID",
  "workflowId": "工作流ID",
  "definition": {
    "nodes": [...],
    "edges": [...]
  }
}
```

**响应:**

```json
{
  "id": "uuid-string",
  "versionId": "版本ID",
  "workflowId": "工作流ID",
  "definition": {...},
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

#### GET /workflow-snapshot/restore/:versionId

恢复指定版本的快照定义。

**响应:**

```json
{
  "nodes": [...],
  "edges": [...]
}
```

---

## 4. 工作流节点 API (WorkflowNode)

基础路径: `/workflow-node`

| 方法   | 路径                              | 描述             | 请求体                  | 响应           |
| ------ | --------------------------------- | ---------------- | ----------------------- | -------------- |
| POST   | /workflow-node                    | 创建节点         | CreateWorkflowNodeDto   | WorkflowNode   |
| POST   | /workflow-node/batch              | 批量创建节点     | CreateWorkflowNodeDto[] | WorkflowNode[] |
| GET    | /workflow-node/version/:versionId | 查询版本节点列表 | -                       | WorkflowNode[] |
| GET    | /workflow-node/:id                | 查询单个节点     | -                       | WorkflowNode   |
| PATCH  | /workflow-node/:id                | 更新节点         | UpdateWorkflowNodeDto   | WorkflowNode   |
| DELETE | /workflow-node/:id                | 删除节点         | -                       | void           |

### 接口详情

#### POST /workflow-node

创建单个节点。

**请求体:**

```json
{
  "versionId": "版本ID",
  "nodeType": "start",
  "nodeName": "开始节点",
  "nodeConfig": {
    "key": "value"
  },
  "nodeOrder": 1,
  "positionX": 100.0,
  "positionY": 200.0
}
```

**响应:**

```json
{
  "id": "uuid-string",
  "versionId": "版本ID",
  "nodeType": "start",
  "nodeName": "开始节点",
  "nodeConfig": {...},
  "nodeOrder": 1,
  "positionX": 100.00,
  "positionY": 200.00,
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

#### POST /workflow-node/batch

批量创建节点，用于一次性导入整个工作流的节点定义。

**请求体:** CreateWorkflowNodeDto 数组

---

## 5. 工作流执行实例 API (WorkflowExecution)

基础路径: `/workflow-execution`

| 方法  | 路径                                     | 描述               | 请求体                                 | 响应                                 |
| ----- | ---------------------------------------- | ------------------ | -------------------------------------- | ------------------------------------ |
| POST  | /workflow-execution                      | 创建执行实例       | CreateWorkflowExecutionDto             | WorkflowExecution                    |
| GET   | /workflow-execution                      | 查询执行实例列表   | Query: page, limit, status, workflowId | PaginatedResult\<WorkflowExecution\> |
| GET   | /workflow-execution/:id                  | 查询单个执行实例   | -                                      | WorkflowExecution                    |
| GET   | /workflow-execution/workflow/:workflowId | 查询工作流执行历史 | -                                      | WorkflowExecution[]                  |
| PATCH | /workflow-execution/:id/status           | 更新执行状态       | { status }                             | WorkflowExecution                    |
| POST  | /workflow-execution/:id/start            | 开始执行           | -                                      | WorkflowExecution                    |
| POST  | /workflow-execution/:id/complete         | 完成执行           | { resultSummary }                      | WorkflowExecution                    |
| POST  | /workflow-execution/:id/fail             | 执行失败           | { errorMessage }                       | WorkflowExecution                    |
| POST  | /workflow-execution/:id/cancel           | 取消执行           | -                                      | WorkflowExecution                    |

### 接口详情

#### POST /workflow-execution

创建工作流执行实例。

**请求体:**

```json
{
  "workflowId": "工作流ID",
  "versionNumber": 1,
  "executorId": "执行者ID",
  "executorName": "执行者名称"
}
```

**响应:**

```json
{
  "id": "uuid-string",
  "workflowId": "工作流ID",
  "versionNumber": 1,
  "status": "pending",
  "startTime": null,
  "endTime": null,
  "executorId": "执行者ID",
  "executorName": "执行者名称",
  "resultSummary": null,
  "errorMessage": null,
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

#### POST /workflow-execution/:id/start

开始执行工作流，状态从 pending 变更为 running，并记录 startTime。

#### POST /workflow-execution/:id/complete

完成执行，状态变更为 completed，记录 endTime 和结果摘要。

**请求体:**

```json
{
  "resultSummary": "执行成功，处理了 100 条数据"
}
```

#### POST /workflow-execution/:id/fail

执行失败，状态变更为 failed，记录错误信息。

**请求体:**

```json
{
  "errorMessage": "连接超时"
}
```

#### POST /workflow-execution/:id/cancel

取消执行，状态变更为 cancelled。

---

## 6. 工作流执行日志 API (WorkflowExecutionLog)

基础路径: `/workflow-execution-log`

| 方法   | 路径                                           | 描述             | 请求体                                 | 响应                                    |
| ------ | ---------------------------------------------- | ---------------- | -------------------------------------- | --------------------------------------- |
| POST   | /workflow-execution-log                        | 创建日志         | CreateWorkflowExecutionLogDto          | WorkflowExecutionLog                    |
| POST   | /workflow-execution-log/batch                  | 批量创建日志     | CreateWorkflowExecutionLogDto[]        | WorkflowExecutionLog[]                  |
| GET    | /workflow-execution-log/execution/:executionId | 查询执行日志列表 | -                                      | WorkflowExecutionLog[]                  |
| GET    | /workflow-execution-log/instance/:instanceId   | 按实例ID查询日志 | Query: page, limit, logLevel, category | PaginatedResult\<WorkflowExecutionLog\> |
| DELETE | /workflow-execution-log/execution/:executionId | 删除执行日志     | -                                      | void                                    |

### 接口详情

#### POST /workflow-execution-log

创建执行日志。

**请求体:**

```json
{
  "executionId": "执行ID",
  "logLevel": "INFO",
  "message": "节点执行成功",
  "nodeId": "节点ID",
  "nodeType": "task",
  "operatorId": "操作者ID",
  "metadata": {
    "duration": 1000
  }
}
```

**响应:**

```json
{
  "id": "uuid-string",
  "executionId": "执行ID",
  "logTime": "2024-01-01T00:00:00.000Z",
  "logLevel": "INFO",
  "message": "节点执行成功",
  "nodeId": "节点ID",
  "nodeType": "task",
  "operatorId": "操作者ID",
  "metadata": {...}
}
```

#### GET /workflow-execution-log/instance/:instanceId

按工作流实例ID查询日志，支持分页和筛选。

**查询参数:**
| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| page | number | 否 | 页码，默认 1 |
| limit | number | 否 | 每页数量，默认 10 |
| logLevel | string | 否 | 日志级别筛选 |
| category | string | 否 | 日志分类筛选 |
| startTime | string | 否 | 开始时间（ISO 8601格式） |
| endTime | string | 否 | 结束时间（ISO 8601格式） |
| search | string | 否 | 搜索关键词 |

---

## 7. 工作流状态流转 API (WorkflowStatusHistory)

基础路径: `/workflow-status-history`

| 方法 | 路径                     | 描述             | 请求体                         | 响应                  |
| ---- | ------------------------ | ---------------- | ------------------------------ | --------------------- |
| POST | /workflow-status-history | 创建状态变更记录 | CreateWorkflowStatusHistoryDto | WorkflowStatusHistory |

> **注意**: 状态历史查询接口已移除，状态变更记录仅由系统内部在发布工作流时自动创建。

### 接口详情

#### POST /workflow-status-history

创建状态变更记录（内部接口，由系统自动调用）。

**请求体:**

```json
{
  "workflowId": "工作流ID",
  "fromStatus": "draft",
  "toStatus": "published",
  "changedById": "变更者ID",
  "changedByName": "变更者名称",
  "reason": "版本稳定，准备上线"
}
```

**响应:**

```json
{
  "id": "uuid-string",
  "workflowId": "工作流ID",
  "fromStatus": "draft",
  "toStatus": "published",
  "changedAt": "2024-01-01T00:00:00.000Z",
  "changedById": "变更者ID",
  "changedByName": "变更者名称",
  "reason": "版本稳定，准备上线"
}
```

---

## DTO 定义

### CreateWorkflowDto

| 字段        | 类型   | 必填 | 最大长度 | 描述       |
| ----------- | ------ | ---- | -------- | ---------- |
| name        | string | 是   | 255      | 工作流名称 |
| description | string | 否   | -        | 工作流描述 |
| creatorId   | string | 是   | 36       | 创建者ID   |
| creatorName | string | 是   | 100      | 创建者名称 |

### UpdateWorkflowDto

| 字段        | 类型   | 必填 | 最大长度 | 描述       |
| ----------- | ------ | ---- | -------- | ---------- |
| name        | string | 否   | 255      | 工作流名称 |
| description | string | 否   | -        | 工作流描述 |

### CreateWorkflowVersionDto

| 字段          | 类型   | 必填 | 最大长度 | 描述               |
| ------------- | ------ | ---- | -------- | ------------------ |
| workflowId    | string | 是   | 36       | 工作流ID           |
| versionNumber | number | 是   | -        | 版本号 (最小值: 1) |
| description   | string | 否   | -        | 版本描述           |
| creatorId     | string | 是   | 36       | 创建者ID           |
| creatorName   | string | 是   | 100      | 创建者名称         |

### CreateWorkflowSnapshotDto

| 字段       | 类型   | 必填 | 最大长度 | 描述           |
| ---------- | ------ | ---- | -------- | -------------- |
| versionId  | string | 是   | 36       | 版本ID         |
| workflowId | string | 是   | 36       | 工作流ID       |
| definition | object | 是   | -        | 工作流定义JSON |

### CreateWorkflowNodeDto

| 字段       | 类型   | 必填 | 最大长度 | 描述         |
| ---------- | ------ | ---- | -------- | ------------ |
| versionId  | string | 是   | 36       | 版本ID       |
| nodeType   | string | 是   | 50       | 节点类型     |
| nodeName   | string | 是   | 255      | 节点名称     |
| nodeConfig | object | 否   | -        | 节点配置JSON |
| nodeOrder  | number | 是   | -        | 节点顺序     |
| positionX  | number | 是   | -        | X坐标位置    |
| positionY  | number | 是   | -        | Y坐标位置    |

### UpdateWorkflowNodeDto

| 字段       | 类型   | 必填 | 最大长度 | 描述         |
| ---------- | ------ | ---- | -------- | ------------ |
| nodeType   | string | 否   | 50       | 节点类型     |
| nodeName   | string | 否   | 255      | 节点名称     |
| nodeConfig | object | 否   | -        | 节点配置JSON |
| nodeOrder  | number | 否   | -        | 节点顺序     |
| positionX  | number | 否   | -        | X坐标位置    |
| positionY  | number | 否   | -        | Y坐标位置    |

### CreateWorkflowExecutionDto

| 字段          | 类型   | 必填 | 最大长度 | 描述       |
| ------------- | ------ | ---- | -------- | ---------- |
| workflowId    | string | 是   | 36       | 工作流ID   |
| versionNumber | number | 是   | -        | 版本号     |
| executorId    | string | 是   | 36       | 执行者ID   |
| executorName  | string | 是   | 100      | 执行者名称 |

### CreateWorkflowExecutionLogDto

| 字段        | 类型     | 必填 | 最大长度 | 描述       |
| ----------- | -------- | ---- | -------- | ---------- |
| executionId | string   | 是   | 36       | 执行ID     |
| logLevel    | LogLevel | 是   | -        | 日志级别   |
| message     | string   | 是   | -        | 日志消息   |
| nodeId      | string   | 否   | 36       | 节点ID     |
| nodeType    | string   | 否   | 50       | 节点类型   |
| operatorId  | string   | 否   | 36       | 操作者ID   |
| metadata    | object   | 否   | -        | 元数据JSON |

### CreateWorkflowStatusHistoryDto

| 字段          | 类型   | 必填 | 最大长度 | 描述       |
| ------------- | ------ | ---- | -------- | ---------- |
| workflowId    | string | 是   | 36       | 工作流ID   |
| fromStatus    | string | 否   | 50       | 原状态     |
| toStatus      | string | 是   | 50       | 目标状态   |
| changedById   | string | 是   | 36       | 变更者ID   |
| changedByName | string | 是   | 100      | 变更者名称 |
| reason        | string | 否   | -        | 变更原因   |

### PaginationDto

| 字段      | 类型   | 必填 | 默认值 | 描述                                    |
| --------- | ------ | ---- | ------ | --------------------------------------- |
| page      | number | 否   | 1      | 页码，最小值 1                          |
| limit     | number | 否   | 10     | 每页数量，最小值 1，最大值 100          |
| sortBy    | string | 否   | -      | 排序字段                                |
| sortOrder | string | 否   | desc   | 排序方向，可选值: asc, desc             |

---

## 枚举定义

### WorkflowStatus

工作流状态枚举。

| 值        | 描述                         |
| --------- | ---------------------------- |
| draft     | 草稿状态，工作流正在编辑中   |
| published | 已发布状态，工作流可以被执行 |

### ExecutionStatus

执行实例状态枚举。

| 值        | 描述                             |
| --------- | -------------------------------- |
| pending   | 待执行，执行实例已创建但尚未开始 |
| running   | 执行中，工作流正在运行           |
| completed | 已完成，工作流执行成功           |
| failed    | 执行失败，工作流执行过程中出错   |
| cancelled | 已取消，工作流执行被手动取消     |

### LogLevel

日志级别枚举。

| 值    | 描述                           |
| ----- | ------------------------------ |
| DEBUG | 调试级别，详细的调试信息       |
| INFO  | 信息级别，常规执行信息         |
| WARN  | 警告级别，潜在问题提示         |
| ERROR | 错误级别，执行错误但可继续     |
| FATAL | 致命级别，严重错误导致执行终止 |

---

## 通用响应格式

### ApiResponse\<T\>

```typescript
interface ApiResponse<T> {
  code: number // 响应状态码
  message: string // 响应消息
  data: T // 响应数据
}
```

### PaginatedResult\<T\>

```typescript
interface PaginatedResult<T> {
  items: T[] // 数据列表
  total: number // 总数量
  page: number // 当前页码
  limit: number // 每页数量
  totalPages: number // 总页数
}
```

**分页响应示例:**

```json
{
  "items": [...],
  "total": 100,
  "page": 1,
  "limit": 10,
  "totalPages": 10
}
```

---

## 变更日志

### 2026-03-11 - 接口重构与清理

以下接口已被移除，请使用替代接口：

**Workflow 模块 - 已删除接口:**

| 已删除接口 | 替代接口 | 说明 |
|-----------|---------|------|
| `POST /workflow/:id/execute` | `POST /workflow/instance/:instanceId/execute` | 通过实例ID执行工作流，更符合资源语义 |
| `GET /workflow/:id/execution-info` | `GET /workflow/instance/:instanceId/execution-info` | 通过实例ID获取执行信息，更符合资源语义 |
| `POST /workflow-version/publish/:workflowId/:versionNumber` | `POST /workflow/:id/publish` | 发布接口已整合到 Workflow 模块，支持可选 versionNumber 参数 |

**Workflow 模块 - 其他已删除接口:**

- `POST /workflow/:id/copy` - 工作流复制接口（前端未调用）

**Workflow Execution Log 模块:**

- `GET /workflow-execution-log/:id` - 单条日志查询（无实际用途）
- `GET /workflow-execution-log/execution/:executionId/level/:level` - 按级别查询（可通过列表查询+筛选替代）
- `GET /workflow-execution-log/execution/:executionId/node/:nodeId` - 按节点查询（可通过列表查询+筛选替代）
- `GET /workflow-execution-log/trace/:traceId` - 按traceId查询（功能未使用）
- `GET /workflow-execution-log/execution/:executionId/category/:category` - 按分类查询（功能未使用）

**Workflow Status History 模块:**

- `GET /workflow-status-history/workflow/:workflowId` - 查询状态历史（前端未实现展示功能）
- `GET /workflow-status-history/:id` - 单条记录查询（无实际用途）
- `GET /workflow-status-history/workflow/:workflowId/latest` - 查询最新状态（功能未使用）
