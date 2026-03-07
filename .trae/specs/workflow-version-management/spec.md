# 工作流创建与版本管理优化

## Why
1. 新建工作流后打开编辑页面会报404错误，因为系统调用 `/latest` 接口但没有任何版本记录
2. 已发布状态的工作流仍可发布新版本，缺乏合理的版本管理控制
3. 缺少基于现有版本创建新版本的便捷功能

## What Changes
- 后端创建工作流时自动创建初始版本记录和空快照
- 前端版本选择组件增加"复制版本"按钮
- 后端新增复制版本API，支持基于指定版本创建新版本
- 已发布状态的工作流禁用发布按钮，改为显示"复制版本"按钮

## Impact
- Affected code:
  - `backend/src/modules/workflow/workflow.service.ts` - 创建工作流逻辑
  - `backend/src/modules/workflow-version/workflow-version.controller.ts` - 新增复制版本API
  - `backend/src/modules/workflow-version/workflow-version.service.ts` - 新增复制版本服务
  - `src/views/WorkflowEditor.vue` - 版本选择UI和发布按钮逻辑
  - `src/api/workflow-version.ts` - 新增复制版本API调用

## ADDED Requirements

### Requirement: 工作流创建时自动初始化版本
系统 SHALL 在创建新工作流时自动创建初始版本记录(v1)和空快照。

#### Scenario: 用户创建新工作流
- **WHEN** 用户创建一个新工作流
- **THEN** 系统应创建工作流记录
- **AND** 系统应创建初始版本记录(versionNumber=1)
- **AND** 系统应创建初始空快照
- **AND** 工作流状态应为"draft"

### Requirement: 版本复制功能
系统 SHALL 提供基于现有版本创建新版本的功能。

#### Scenario: 用户复制版本
- **WHEN** 用户点击"复制版本"按钮
- **THEN** 系统应基于当前选中版本创建新版本
- **AND** 新版本号应为当前最大版本号+1
- **AND** 新版本应复制原版本的快照定义
- **AND** 工作流状态应重置为"draft"
- **AND** 当前版本号应更新为新版本号

### Requirement: 已发布工作流的版本管理
系统 SHALL 限制已发布工作流的发布功能并提供复制替代方案。

#### Scenario: 已发布工作流显示复制按钮
- **WHEN** 工作流状态为"published"
- **THEN** 发布按钮应隐藏
- **AND** 应显示"复制版本"按钮

## MODIFIED Requirements

### Requirement: 工作流创建流程
创建工作流时，系统 SHALL 同时创建初始版本记录和空快照，确保后续版本查询不会返回404。

**原有实现**:
```typescript
async create(createWorkflowDto: CreateWorkflowDto): Promise<Workflow> {
  const workflow = this.workflowRepository.create({
    ...createWorkflowDto,
    status: WorkflowStatus.DRAFT,
    currentVersion: 1
  })
  return await this.workflowRepository.save(workflow)
}
```

**修改后**:
```typescript
async create(createWorkflowDto: CreateWorkflowDto): Promise<Workflow> {
  const queryRunner = this.dataSource.createQueryRunner()
  await queryRunner.connect()
  await queryRunner.startTransaction()

  try {
    // 1. 创建工作流记录
    const workflow = queryRunner.manager.create(Workflow, {
      ...createWorkflowDto,
      status: WorkflowStatus.DRAFT,
      currentVersion: 1
    })
    const savedWorkflow = await queryRunner.manager.save(workflow)

    // 2. 创建初始版本记录
    const version = queryRunner.manager.create(WorkflowVersion, {
      workflowId: savedWorkflow.id,
      versionNumber: 1,
      description: '初始版本',
      creatorId: createWorkflowDto.creatorId,
      creatorName: createWorkflowDto.creatorName
    })
    const savedVersion = await queryRunner.manager.save(version)

    // 3. 创建初始空快照
    const snapshot = queryRunner.manager.create(WorkflowSnapshot, {
      workflowId: savedWorkflow.id,
      versionId: savedVersion.id,
      definition: { nodes: [], edges: [] }
    })
    await queryRunner.manager.save(snapshot)

    await queryRunner.commitTransaction()
    return savedWorkflow
  } catch (error) {
    await queryRunner.rollbackTransaction()
    throw error
  } finally {
    await queryRunner.release()
  }
}
```
