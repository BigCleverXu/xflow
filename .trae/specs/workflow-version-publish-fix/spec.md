# 工作流版本发布功能修复与优化规范

## Why
当前工作流版本发布功能存在以下问题：
1. 缺少版本发布唯一性控制，可能同时存在多个"发布"状态的版本
2. 没有历史版本状态管理机制，无法区分当前使用版本和历史版本
3. 缺少版本重发布机制，无法将历史版本重新发布使用
4. 版本状态枚举不完整，缺少"历史"状态

## What Changes
- 新增 `history` 状态到 `WorkflowVersionStatus` 枚举
- 创建数据库迁移文件，更新版本状态枚举类型
- 修改发布逻辑，确保同一工作流只能有一个"发布"状态的版本
- 实现历史版本自动转换机制
- 实现版本重发布功能
- 添加必要的错误处理和事务管理

## Impact
- Affected specs: 工作流版本管理、发布机制
- Affected code:
  - `backend/src/modules/workflow-version/entities/workflow-version.entity.ts` - 状态枚举
  - `backend/src/migrations/` - 新增迁移文件
  - `backend/src/modules/workflow/workflow.service.ts` - 发布逻辑
  - `backend/src/modules/workflow-version/workflow-version.service.ts` - 版本状态管理
  - `backend/src/modules/workflow-version/workflow-version.controller.ts` - 发布API
  - 前端相关组件 - 发布按钮和状态显示

## ADDED Requirements

### Requirement: 版本状态枚举扩展
系统 SHALL 在 `WorkflowVersionStatus` 枚举中新增 `history` 状态。

#### Scenario: 状态枚举定义
- **WHEN** 系统定义版本状态枚举
- **THEN** 枚举应包含三个状态：`draft`（草稿）、`published`（发布）、`history`（历史）
- **AND** 默认状态应为 `draft`

### Requirement: 版本发布唯一性控制
系统 SHALL 确保同一工作流在同一时间只能有一个处于"发布"状态的版本。

#### Scenario: 发布新版本
- **WHEN** 用户发布一个工作流版本
- **AND** 该工作流当前没有"发布"状态的版本
- **THEN** 该版本状态应更新为"发布"
- **AND** 工作流状态应更新为"已发布"

#### Scenario: 发布时存在其他已发布版本
- **WHEN** 用户发布一个工作流版本
- **AND** 该工作流当前已有"发布"状态的版本
- **THEN** 原有"发布"状态的版本应自动变更为"历史"状态
- **AND** 新发布的版本状态应更新为"发布"
- **AND** 工作流当前版本号应更新为新发布的版本号

### Requirement: 历史版本状态管理
系统 SHALL 在发布新版本时自动管理历史版本状态。

#### Scenario: 历史版本自动转换
- **WHEN** 用户发布新版本
- **AND** 存在当前"发布"状态的版本
- **THEN** 当前"发布"状态的版本应自动变更为"历史"状态
- **AND** 所有"保存"状态的版本保持不变

#### Scenario: 保存状态版本不受影响
- **WHEN** 用户发布新版本
- **AND** 存在多个"保存"状态的版本
- **THEN** 所有"保存"状态的版本应保持原有状态
- **AND** 不应改变任何"保存"状态版本的状态

### Requirement: 版本重发布机制
系统 SHALL 允许任何状态的工作流版本重新发布。

#### Scenario: 重发布历史版本
- **WHEN** 用户重新发布一个"历史"状态的版本
- **THEN** 当前"发布"状态的版本应变更为"历史"状态
- **AND** 被重发布的版本状态应更新为"发布"
- **AND** 工作流当前版本号应更新为重发布的版本号

#### Scenario: 重发布保存版本
- **WHEN** 用户重新发布一个"保存"状态的版本
- **THEN** 当前"发布"状态的版本应变更为"历史"状态
- **AND** 被重发布的版本状态应更新为"发布"
- **AND** 工作流当前版本号应更新为重发布的版本号

#### Scenario: 重发布当前发布版本
- **WHEN** 用户尝试重新发布当前已处于"发布"状态的版本
- **THEN** 系统应返回错误提示"该版本已处于发布状态"
- **AND** 不应执行任何状态变更操作

### Requirement: 工作流使用规则
系统 SHALL 确保最新发布的工作流版本成为系统当前使用的工作流版本。

#### Scenario: 更新工作流当前版本
- **WHEN** 用户发布或重发布某个版本
- **THEN** 工作流的 `currentVersion` 字段应更新为该版本号
- **AND** 工作流状态应更新为"已发布"

### Requirement: 数据库迁移
系统 SHALL 提供数据库迁移脚本以支持新增的 `history` 状态。

#### Scenario: 执行迁移
- **WHEN** 系统执行数据库迁移
- **THEN** `workflow_version` 表的 `status` 列应支持 `history` 值
- **AND** 现有数据应保持不变

### Requirement: 错误处理机制
系统 SHALL 提供完善的错误处理机制。

#### Scenario: 版本不存在
- **WHEN** 用户尝试发布不存在的版本
- **THEN** 系统应返回 404 错误
- **AND** 错误消息应为"版本不存在"

#### Scenario: 工作流不存在
- **WHEN** 用户尝试发布不存在的工作流的版本
- **THEN** 系统应返回 404 错误
- **AND** 错误消息应为"工作流不存在"

#### Scenario: 版本已发布
- **WHEN** 用户尝试重新发布已处于"发布"状态的版本
- **THEN** 系统应返回 400 错误
- **AND** 错误消息应为"该版本已处于发布状态"

### Requirement: 事务管理
系统 SHALL 使用数据库事务确保状态变更的原子性。

#### Scenario: 发布操作事务
- **WHEN** 执行发布操作
- **THEN** 所有状态变更应在同一事务中完成
- **AND** 如果任何步骤失败，应回滚所有变更
- **AND** 事务应正确释放资源

## MODIFIED Requirements

### Requirement: 工作流发布功能
系统 SHALL 修改发布逻辑以支持版本状态管理和唯一性控制。

**原有实现**:
```typescript
async publish(id: string): Promise<Workflow> {
  const workflow = await queryRunner.manager.findOne(Workflow, { where: { id } });
  if (!workflow) {
    throw new NotFoundException(`Workflow with ID "${id}" not found`);
  }
  
  workflow.status = WorkflowStatus.PUBLISHED;
  await queryRunner.manager.save(workflow);
  
  const currentVersion = await queryRunner.manager.findOne(WorkflowVersion, {
    where: { workflowId: id, versionNumber: workflow.currentVersion }
  });
  
  if (currentVersion) {
    currentVersion.status = WorkflowVersionStatus.PUBLISHED;
    await queryRunner.manager.save(currentVersion);
  }
  
  return workflow;
}
```

**修改后**:
```typescript
async publishVersion(workflowId: string, versionNumber: number): Promise<Workflow> {
  const queryRunner = this.dataSource.createQueryRunner();
  await queryRunner.connect();
  await queryRunner.startTransaction();
  
  try {
    const workflow = await queryRunner.manager.findOne(Workflow, { where: { id: workflowId } });
    if (!workflow) {
      throw new NotFoundException(`工作流 ${workflowId} 不存在`);
    }
    
    const targetVersion = await queryRunner.manager.findOne(WorkflowVersion, {
      where: { workflowId, versionNumber }
    });
    if (!targetVersion) {
      throw new NotFoundException(`版本 ${versionNumber} 不存在`);
    }
    
    if (targetVersion.status === WorkflowVersionStatus.PUBLISHED) {
      throw new BadRequestException('该版本已处于发布状态');
    }
    
    const currentPublishedVersion = await queryRunner.manager.findOne(WorkflowVersion, {
      where: { workflowId, status: WorkflowVersionStatus.PUBLISHED }
    });
    
    if (currentPublishedVersion) {
      currentPublishedVersion.status = WorkflowVersionStatus.HISTORY;
      await queryRunner.manager.save(currentPublishedVersion);
    }
    
    targetVersion.status = WorkflowVersionStatus.PUBLISHED;
    await queryRunner.manager.save(targetVersion);
    
    workflow.status = WorkflowStatus.PUBLISHED;
    workflow.currentVersion = versionNumber;
    await queryRunner.manager.save(workflow);
    
    await queryRunner.commitTransaction();
    return workflow;
  } catch (error) {
    await queryRunner.rollbackTransaction();
    throw error;
  } finally {
    await queryRunner.release();
  }
}
```

### Requirement: 版本状态枚举
系统 SHALL 扩展版本状态枚举以包含历史状态。

**原有定义**:
```typescript
export enum WorkflowVersionStatus {
  DRAFT = 'draft',
  PUBLISHED = 'published',
}
```

**修改后**:
```typescript
export enum WorkflowVersionStatus {
  DRAFT = 'draft',
  PUBLISHED = 'published',
  HISTORY = 'history',
}
```
