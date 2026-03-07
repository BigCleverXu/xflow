# 工作流执行功能规范

## Why

当前工作流系统仅支持前端纯静态运行，无法实现与后端接口的交互执行。需要实现完整的工作流执行功能，支持通过 API 调用执行已发布的工作流，并在工作流列表中提供快速查看入参、出参和请求地址的能力。

## What Changes

- 新增工作流执行 API 接口，支持通过 POST 方式调用已发布工作流
- 整合前端静态执行与后端执行逻辑，实现统一的执行入口
- 在工作流列表页面增加快速复制、查看入参/出参/请求地址功能
- 建立完整的异常处理机制，包括接口调用失败、数据解析错误等场景
- 后端新增工作流执行入口接口，接收开始节点参数，返回结束节点变量

## Impact

- Affected specs: 工作流执行能力、工作流列表展示
- Affected code:
  - `src/api/workflow.ts` - 新增执行接口
  - `src/views/WorkflowList.vue` - 增强列表功能
  - `backend/src/modules/workflow/workflow.controller.ts` - 新增执行入口
  - `backend/src/modules/workflow/workflow.service.ts` - 执行逻辑实现
  - `src/composables/useFlowExecutor.ts` - 整合后端执行逻辑

## ADDED Requirements

### Requirement: 工作流执行 API 接口

系统应提供通过 POST 方式调用已发布工作流的接口。

#### Scenario: 成功执行已发布工作流

- **WHEN** 用户通过 POST 请求调用 `/workflow/{workflowId}/execute` 接口
- **AND** 请求体包含开始节点配置的参数变量
- **AND** 工作流已发布且无更新版本
- **THEN** 系统执行工作流并返回结束节点定义的变量数据

#### Scenario: 工作流未发布时自动使用最新发布版本

- **WHEN** 用户调用工作流执行接口
- **AND** 当前工作流 ID 对应的工作流未发布或已有新版本发布
- **THEN** 系统自动查找并使用最新的已发布版本执行

#### Scenario: 执行失败时返回错误信息

- **WHEN** 工作流执行过程中发生错误
- **THEN** 系统返回详细的错误信息，包括错误类型、错误节点、错误原因

### Requirement: 工作流列表增强功能

工作流列表应支持快速复制和查看工作流执行信息。

#### Scenario: 查看工作流执行信息

- **WHEN** 用户点击工作流列表中的"查看详情"按钮
- **THEN** 系统显示该工作流的入参定义、出参定义、请求地址

#### Scenario: 快速复制工作流

- **WHEN** 用户点击工作流列表中的"复制"按钮
- **THEN** 系统创建工作流副本，包括当前版本的流程定义

#### Scenario: 复制请求地址

- **WHEN** 用户点击复制请求地址按钮
- **THEN** 系统将完整的执行 API 地址复制到剪贴板

### Requirement: 前端执行器整合

前端执行器应支持与后端接口交互的执行模式。

#### Scenario: 本地执行模式

- **WHEN** 工作流处于草稿状态或用户选择本地执行
- **THEN** 系统使用前端静态执行器执行工作流

#### Scenario: 后端执行模式

- **WHEN** 工作流已发布且用户选择后端执行
- **THEN** 系统调用后端 API 执行工作流，并实时显示执行状态

### Requirement: 异常处理机制

系统应建立完整的异常处理机制。

#### Scenario: 接口调用失败

- **WHEN** 后端 API 调用失败（网络错误、超时等）
- **THEN** 系统显示友好的错误提示，并提供重试选项

#### Scenario: 数据解析错误

- **WHEN** 返回的数据格式不符合预期
- **THEN** 系统记录详细日志并显示解析错误信息

#### Scenario: 工作流不存在

- **WHEN** 请求的工作流 ID 不存在
- **THEN** 系统返回 404 错误并提示工作流不存在

## MODIFIED Requirements

### Requirement: 工作流发布逻辑

工作流发布时应生成可执行的 API 端点信息。

- 发布成功后，系统应生成唯一的执行 API 地址
- 执行地址格式：`{baseUrl}/workflow/{workflowId}/execute`
- 系统应记录发布时的开始节点参数定义和结束节点输出定义

### Requirement: 工作流版本管理

当工作流有新版本发布时，执行接口应自动使用最新发布版本。

- 系统应维护工作流的最新发布版本号
- 执行时自动获取最新发布版本的流程定义
- 如果没有发布版本，返回错误提示

## Technical Design

### API Design

#### POST /workflow/:id/execute

执行已发布的工作流

**请求体：**

```json
{
  "variables": {
    "var1": "value1",
    "var2": "value2"
  }
}
```

**响应体：**

```json
{
  "code": 200,
  "message": "执行成功",
  "data": {
    "executionId": "exec_xxx",
    "status": "completed",
    "output": {
      "result1": "value1",
      "result2": "value2"
    },
    "startTime": "2024-01-01T00:00:00Z",
    "endTime": "2024-01-01T00:00:01Z"
  }
}
```

#### GET /workflow/:id/execution-info

获取工作流执行信息

**响应体：**

```json
{
  "code": 200,
  "data": {
    "workflowId": "xxx",
    "executionUrl": "http://xxx/workflow/xxx/execute",
    "inputVariables": [
      {
        "name": "var1",
        "type": "string",
        "required": true,
        "description": "变量描述"
      }
    ],
    "outputVariables": [
      {
        "name": "result1",
        "type": "string",
        "description": "输出描述"
      }
    ]
  }
}
```

### Frontend Components

#### WorkflowList Enhancement

- 新增"复制"操作按钮
- 新增"查看执行信息"操作按钮
- 新增执行信息弹窗组件，展示入参、出参、请求地址

#### Execution Mode Toggle

- 在工作流编辑器中新增执行模式切换
- 支持本地执行和后端执行两种模式
