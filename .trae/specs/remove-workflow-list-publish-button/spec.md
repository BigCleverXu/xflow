# 移除工作流列表发布按钮 Spec

## Why
工作流列表页面的发布按钮位置不合适，用户应该在编辑页面完成工作流设计后再进行发布操作，这样更符合用户操作流程。

## What Changes
- 删除 WorkflowList.vue 中的发布按钮及相关代码
- 发布功能保留在工作流编辑页面（WorkflowEditor.vue）

## Impact
- Affected code: `src/views/WorkflowList.vue`
- 用户需要进入编辑页面才能发布工作流

## ADDED Requirements

### Requirement: 发布按钮位置调整
系统 SHALL 将发布按钮仅保留在工作流编辑页面，从工作流列表页面移除。

#### Scenario: 用户在工作流列表页面
- **WHEN** 用户查看工作流列表
- **THEN** 不应看到发布按钮
- **AND** 只能看到编辑、查看执行信息、删除按钮

#### Scenario: 用户在工作流编辑页面
- **WHEN** 用户进入工作流编辑页面
- **AND** 当前版本状态为草稿或历史
- **THEN** 可以看到发布按钮
- **AND** 可以点击发布按钮发布工作流

## REMOVED Requirements

### Requirement: 工作流列表发布功能
**Reason**: 发布操作应在编辑页面完成，确保用户在发布前已确认工作流设计
**Migration**: 用户需进入编辑页面进行发布操作
