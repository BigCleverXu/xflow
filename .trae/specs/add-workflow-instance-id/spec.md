# 工作流实例ID规范

## Why
当前工作流的执行接口使用工作流的主键 ID（UUID）作为请求地址的一部分。当工作流被复制或版本升级后重新创建时，UUID 会变化，导致原有的请求地址失效。需要设计一个永远不会变化的实例 ID，确保请求地址的稳定性。

## What Changes
- 在 Workflow 实体中新增 `instanceId` 字段，作为工作流的稳定标识符
- 执行接口和执行信息接口改为使用 `instanceId` 而非 `id`
- 前端展示和调用接口时使用 `instanceId`
- 确保复制工作流时生成新的独立实例 ID

## Impact
- Affected specs: 工作流执行能力、工作流列表展示
- Affected code:
  - `backend/src/modules/workflow/entities/workflow.entity.ts` - 新增 instanceId 字段
  - `backend/src/modules/workflow/workflow.service.ts` - 修改执行逻辑
  - `backend/src/modules/workflow/workflow.controller.ts` - 新增基于实例ID的接口
  - `src/views/WorkflowList.vue` - 使用 instanceId 展示请求地址
  - `src/api/workflow.ts` - 修改接口调用
  - `src/components/ExecutionInfoDialog.vue` - 使用 instanceId

## ADDED Requirements

### Requirement: 工作流实例ID
系统应为每个工作流分配一个唯一的实例 ID，该 ID 在工作流生命周期内保持不变。

#### Scenario: 创建工作流时生成实例ID
- **WHEN** 用户创建新工作流
- **THEN** 系统自动生成唯一的实例 ID（格式：`wf_` 前缀 + 随机字符串）
- **AND** 实例 ID 不可修改

#### Scenario: 复制工作流时生成新的实例ID
- **WHEN** 用户复制工作流
- **THEN** 新工作流获得新的实例 ID
- **AND** 原工作流的实例 ID 保持不变

#### Scenario: 版本升级时实例ID不变
- **WHEN** 工作流版本升级或发布
- **THEN** 工作流的实例 ID 保持不变

### Requirement: 执行接口使用实例ID
执行相关接口应使用实例 ID 而非主键 ID。

#### Scenario: 执行工作流使用实例ID
- **WHEN** 用户调用执行接口
- **THEN** 接口路径使用实例 ID：`POST /workflow/instance/:instanceId/execute`
- **AND** 系统根据实例 ID 查找工作流并执行

#### Scenario: 获取执行信息使用实例ID
- **WHEN** 用户获取执行信息
- **THEN** 接口路径使用实例 ID：`GET /workflow/instance/:instanceId/execution-info`
- **AND** 系统根据实例 ID 查找工作流并返回信息

## MODIFIED Requirements

### Requirement: Workflow 实体结构
Workflow 实体新增 instanceId 字段。

```typescript
@Column({ type: 'varchar', length: 32, unique: true, name: 'instance_id' })
instanceId: string;  // 格式: wf_xxxxxxxxxxxxxxxx
```

### Requirement: 执行信息弹窗
执行信息弹窗应使用 instanceId 构建请求地址。

## Technical Design

### 实例ID格式
- 前缀：`wf_`
- 总长度：20 字符（包含前缀）
- 生成规则：`wf_` + nanoid(16) 或时间戳+随机数

### API 设计
```
POST /workflow/instance/:instanceId/execute
GET /workflow/instance/:instanceId/execution-info
```

### 数据库迁移
需要为现有工作流生成实例 ID。
