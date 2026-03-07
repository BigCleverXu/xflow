# 版本复制与保存功能修复规范

## Why

当前工作流版本复制与保存功能存在严重的数据隔离问题：

1. 版本复制时创建的快照与保存时更新的快照不是同一个快照记录
2. 版本复制创建的是版本关联快照（versionId 有值），而保存操作更新的是草稿快照（versionId 为 null）
3. 导致用户编辑 v2 版本后保存的内容实际保存到了草稿快照中，而 v2 版本关联的快照从未被更新
4. 切换版本或刷新页面时，加载的是版本关联快照，导致编辑内容丢失

## What Changes

- 修改后端 `saveDraft` 方法，支持传入 `versionId` 参数
- 当版本 ID 存在且版本状态为草稿时，更新该版本关联的快照
- 修改前端保存逻辑，传入当前版本 ID
- 确保版本复制后，新版本的编辑和保存操作正确更新该版本的快照

## Impact

- Affected specs: 工作流快照保存机制、版本编辑流程
- Affected code:
  - `backend/src/modules/workflow-snapshot/workflow-snapshot.service.ts` - saveDraft 方法
  - `backend/src/modules/workflow-snapshot/workflow-snapshot.controller.ts` - saveDraft API
  - `backend/src/modules/workflow-snapshot/dto/create-workflow-snapshot.dto.ts` - DTO 定义
  - `src/api/workflow-snapshot.ts` - 前端 API 调用
  - `src/views/WorkflowEditor.vue` - 保存逻辑

## ADDED Requirements

### Requirement: 版本快照保存机制

系统 SHALL 支持将草稿版本的编辑内容保存到该版本关联的快照中。

#### Scenario: 保存草稿版本内容

- **WHEN** 用户编辑一个草稿状态的版本
- **AND** 用户点击保存按钮
- **THEN** 系统应更新该版本关联的快照数据
- **AND** 快照的 versionId 应保持不变
- **AND** 快照的 definition 应更新为当前编辑内容

#### Scenario: 保存时指定版本 ID

- **WHEN** 前端调用保存 API
- **AND** 传入了有效的版本 ID
- **AND** 该版本状态为草稿
- **THEN** 系统应更新该版本关联的快照
- **AND** 不应创建新的快照记录

#### Scenario: 保存时版本不存在

- **WHEN** 前端调用保存 API
- **AND** 传入的版本 ID 不存在
- **THEN** 系统应返回 404 错误
- **AND** 错误消息应为"版本不存在"

#### Scenario: 保存已发布版本

- **WHEN** 前端调用保存 API
- **AND** 传入的版本状态为已发布
- **THEN** 系统应返回 400 错误
- **AND** 错误消息应为"已发布的版本无法保存"

### Requirement: 版本复制后保存隔离

系统 SHALL 确保版本复制后各版本的编辑和保存操作相互独立。

#### Scenario: 复制版本后编辑保存

- **WHEN** 用户从 v1 版本复制创建 v2 版本
- **AND** 用户编辑 v2 版本并保存
- **THEN** v2 版本的快照应更新为编辑后的内容
- **AND** v1 版本的快照应保持不变

#### Scenario: 多次版本复制编辑

- **WHEN** 用户依次复制创建 v2、v3 版本
- **AND** 分别编辑并保存各版本
- **THEN** 每个版本的快照应独立保存各自的编辑内容
- **AND** 版本间数据不应相互影响

### Requirement: 前端保存逻辑优化

系统 SHALL 在保存时传入当前版本信息。

#### Scenario: 前端保存调用

- **WHEN** 用户点击保存按钮
- **THEN** 前端应传入当前工作流 ID
- **AND** 前端应传入当前版本 ID（如果存在）
- **AND** 前端应传入当前流程定义数据

#### Scenario: 版本复制后首次保存

- **WHEN** 用户复制版本后首次保存
- **THEN** 前端应传入新版本的 ID
- **AND** 后端应更新新版本关联的快照

## MODIFIED Requirements

### Requirement: 草稿快照保存方法

系统 SHALL 修改 saveDraft 方法以支持版本快照更新。

**原有实现**:

```typescript
async saveDraft(
  workflowId: string,
  definition: Record<string, any>,
): Promise<WorkflowSnapshot> {
  const workflow = await this.workflowRepository.findOne({
    where: { id: workflowId },
  });
  if (!workflow) {
    throw new NotFoundException(`工作流 ${workflowId} 不存在`);
  }

  // 只查找 versionId 为 null 的草稿快照
  const existingDraft = await this.snapshotRepository.findOne({
    where: { workflowId, versionId: null as any },
  });

  if (existingDraft) {
    existingDraft.definition = definition;
    return this.snapshotRepository.save(existingDraft);
  }

  const snapshot = this.snapshotRepository.create({
    workflowId,
    definition,
  });
  return this.snapshotRepository.save(snapshot);
}
```

**修改后**:

```typescript
async saveDraft(
  workflowId: string,
  definition: Record<string, any>,
  versionId?: string,
): Promise<WorkflowSnapshot> {
  const workflow = await this.workflowRepository.findOne({
    where: { id: workflowId },
  });
  if (!workflow) {
    throw new NotFoundException(`工作流 ${workflowId} 不存在`);
  }

  // 如果传入了版本ID，检查版本是否存在且为草稿状态
  if (versionId) {
    const version = await this.versionRepository.findOne({
      where: { id: versionId },
    });
    if (!version) {
      throw new NotFoundException(`版本 ${versionId} 不存在`);
    }
    if (version.status === WorkflowVersionStatus.PUBLISHED) {
      throw new BadRequestException('已发布的版本无法保存');
    }

    // 查找该版本关联的快照
    const existingSnapshot = await this.snapshotRepository.findOne({
      where: { versionId },
    });

    if (existingSnapshot) {
      existingSnapshot.definition = definition;
      return this.snapshotRepository.save(existingSnapshot);
    }

    // 如果版本没有快照，创建新的
    const snapshot = this.snapshotRepository.create({
      workflowId,
      versionId,
      definition,
    });
    return this.snapshotRepository.save(snapshot);
  }

  // 没有传入版本ID时，保存到草稿快照（versionId 为 null）
  const existingDraft = await this.snapshotRepository.findOne({
    where: { workflowId, versionId: null as any },
  });

  if (existingDraft) {
    existingDraft.definition = definition;
    return this.snapshotRepository.save(existingDraft);
  }

  const snapshot = this.snapshotRepository.create({
    workflowId,
    definition,
  });
  return this.snapshotRepository.save(snapshot);
}
```

### Requirement: 保存 API 接口

系统 SHALL 修改保存 API 以接收版本 ID 参数。

**原有实现**:

```typescript
@Post('draft/:workflowId')
saveDraft(
  @Param('workflowId') workflowId: string,
  @Body('definition') definition: Record<string, any>,
): Promise<WorkflowSnapshot> {
  return this.snapshotService.saveDraft(workflowId, definition);
}
```

**修改后**:

```typescript
@Post('draft/:workflowId')
saveDraft(
  @Param('workflowId') workflowId: string,
  @Body() body: { definition: Record<string, any>; versionId?: string },
): Promise<WorkflowSnapshot> {
  return this.snapshotService.saveDraft(
    workflowId,
    body.definition,
    body.versionId,
  );
}
```

### Requirement: 前端保存调用

系统 SHALL 修改前端保存逻辑以传入版本 ID。

**原有实现**:

```typescript
const handleSave = async () => {
  const graphData = lfInstance.value.getGraphData()
  const response = await workflowSnapshotApi.saveDraft(workflowId.value, graphData)
  // ...
}
```

**修改后**:

```typescript
const handleSave = async () => {
  const graphData = lfInstance.value.getGraphData()
  const response = await workflowSnapshotApi.saveDraft(
    workflowId.value,
    graphData,
    currentVersion.value?.id // 传入当前版本ID
  )
  // ...
}
```

## REMOVED Requirements

无移除的需求。
