# 工作流状态管理增强规范

## Why
当前工作流管理系统在版本状态管理和权限控制方面存在以下问题：
1. 版本选择下拉框中无法区分"保存"和"发布"两种状态，用户难以识别哪些版本是草稿，哪些是已发布状态
2. 已发布的工作流仍可自由编辑，缺乏权限控制，可能导致已发布工作流被意外修改，影响生产环境稳定性
3. 工作流列表中的状态显示逻辑不够清晰，用户可能混淆"保存"状态和"发布"状态

需要增强版本状态管理、编辑权限控制以及列表状态显示，提升系统的安全性和用户体验。

## What Changes
- 在WorkflowVersion实体中添加status字段，支持"draft"和"published"两种状态
- 在版本选择下拉框中显示每个版本的状态标识（"草稿"或"已发布"）
- 为已发布状态的工作流添加编辑限制，阻止编辑操作并弹出提示
- 优化工作流列表状态显示逻辑，统一以发布状态为准
- 确保版本状态与工作流状态的实时同步

## Impact
- Affected specs:
  - workflow-version-management - 版本管理功能增强
  - workflow-save-publish-refactor - 保存发布机制优化
  - optimize-version-display - 版本显示优化
- Affected code:
  - 后端:
    - `backend/src/modules/workflow-version/entities/workflow-version.entity.ts` - 添加status字段
    - `backend/src/modules/workflow-version/workflow-version.service.ts` - 版本状态管理逻辑
    - `backend/src/modules/workflow/workflow.service.ts` - 发布时更新版本状态
    - `backend/src/modules/workflow-snapshot/workflow-snapshot.service.ts` - 保存时创建草稿版本
  - 前端:
    - `src/views/WorkflowEditor.vue` - 版本选择UI、编辑权限控制
    - `src/views/WorkflowList.vue` - 状态显示优化
    - `src/types/api/index.ts` - 添加版本状态类型定义

## ADDED Requirements

### Requirement: 版本状态字段
系统 SHALL 为每个工作流版本添加状态标识，区分"草稿"和"已发布"两种状态。

#### Scenario: 版本创建时状态初始化
- **WHEN** 系统创建新版本
- **THEN** 版本状态应初始化为"draft"（草稿）
- **AND** 版本状态应持久化到数据库

#### Scenario: 版本发布时状态更新
- **WHEN** 工作流被发布
- **THEN** 对应版本的状态应更新为"published"（已发布）
- **AND** 版本状态更新应与工作流状态更新保持事务一致性

### Requirement: 版本选择下拉框状态显示
系统 SHALL 在版本选择下拉框中显示每个版本的状态标识。

#### Scenario: 用户查看版本下拉列表
- **WHEN** 用户点击版本选择下拉框
- **THEN** 每个版本项应显示版本号
- **AND** 每个版本项应显示创建时间
- **AND** 每个版本项应显示状态标识（"草稿"或"已发布"）
- **AND** 状态标识应使用不同颜色区分（草稿用灰色，已发布用绿色）
- **AND** 最新版本应显示"最新"标识

#### Scenario: 版本状态实时同步
- **WHEN** 工作流发布成功
- **THEN** 版本下拉框中的版本状态应立即更新
- **AND** 无需刷新页面即可看到最新状态

### Requirement: 已发布工作流编辑限制
系统 SHALL 限制已发布状态工作流的编辑操作，防止意外修改。

#### Scenario: 用户尝试编辑已发布工作流
- **WHEN** 工作流状态为"published"
- **AND** 用户尝试修改节点配置或流程定义
- **THEN** 系统应阻止编辑操作
- **AND** 显示明确的提示信息："当前工作流已发布，无法编辑。如需修改，请复制版本创建新草稿。"
- **AND** 提供"复制版本"按钮作为替代方案

#### Scenario: 用户查看已发布工作流
- **WHEN** 工作流状态为"published"
- **THEN** 画布应处于只读模式
- **AND** 节点配置面板应禁用编辑
- **AND** 工具栏的"保存"按钮应禁用
- **AND** 工具栏应显示"复制版本"按钮

#### Scenario: 草稿工作流正常编辑
- **WHEN** 工作流状态为"draft"
- **THEN** 用户可以正常编辑节点配置
- **AND** 用户可以正常修改流程定义
- **AND** "保存"按钮可用

### Requirement: 工作流列表状态显示优化
系统 SHALL 优化工作流列表中的状态显示逻辑，统一以发布状态为准。

#### Scenario: 工作流列表状态显示
- **WHEN** 用户查看工作流列表
- **THEN** 每个工作流应显示其当前状态（"草稿"或"已发布"）
- **AND** 状态应基于工作流的status字段显示
- **AND** 状态标识应清晰醒目

#### Scenario: 工作流发布后状态更新
- **WHEN** 工作流发布成功
- **THEN** 列表中的状态应立即更新为"已发布"
- **AND** 无需刷新页面即可看到最新状态

### Requirement: 单元测试覆盖
系统 SHALL 为所有新增功能提供完整的单元测试用例。

#### Scenario: 前端测试覆盖
- **WHEN** 执行前端单元测试
- **THEN** 版本状态显示测试通过
- **AND** 编辑权限控制测试通过
- **AND** 列表状态显示测试通过

#### Scenario: 后端测试覆盖
- **WHEN** 执行后端单元测试
- **THEN** 版本状态字段测试通过
- **AND** 版本状态更新测试通过
- **AND** 编辑权限验证测试通过

## MODIFIED Requirements

### Requirement: 版本创建流程
创建版本时，系统 SHALL 同时设置版本状态为草稿状态。

**原有实现**:
- 版本创建时不包含状态字段
- 无法区分草稿版本和已发布版本

**修改后**:
- 版本创建时状态默认为"draft"
- 发布时状态更新为"published"
- 版本状态与工作流状态保持同步

### Requirement: 发布操作流程
发布工作流时，系统 SHALL 同时更新版本状态和工作流状态。

**原有实现**:
```typescript
async publish(id: string): Promise<Workflow> {
  const workflow = await this.findById(id)
  workflow.status = WorkflowStatus.PUBLISHED
  return await this.workflowRepository.save(workflow)
}
```

**修改后**:
```typescript
async publish(id: string): Promise<Workflow> {
  const queryRunner = this.dataSource.createQueryRunner()
  await queryRunner.connect()
  await queryRunner.startTransaction()

  try {
    const workflow = await this.findById(id)
    workflow.status = WorkflowStatus.PUBLISHED
    const savedWorkflow = await queryRunner.manager.save(workflow)

    // 更新当前版本状态为已发布
    const version = await this.workflowVersionService.findByWorkflowIdAndVersionNumber(
      id,
      workflow.currentVersion
    )
    if (version) {
      version.status = WorkflowVersionStatus.PUBLISHED
      await queryRunner.manager.save(version)
    }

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

### Requirement: 复制版本功能
复制版本时，系统 SHALL 创建新的草稿版本。

**原有实现**:
- 复制版本创建新版本记录
- 新版本继承原版本的流程定义

**修改后**:
- 复制版本创建新版本记录
- 新版本状态为"draft"
- 新版本继承原版本的流程定义
- 工作流状态重置为"draft"

## REMOVED Requirements

无移除的需求。
