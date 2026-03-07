# 工作流保存与发布机制重构规范

## Why
当前工作流的保存和版本管理机制存在以下问题：
1. 配置保存时自动调用保存接口，导致频繁创建版本，版本历史冗余
2. 版本号在每次保存时生成，而非发布时生成，无法区分"草稿版本"和"正式版本"
3. 发布功能仅在列表页面可用，编辑页面缺少发布入口，用户体验不连贯

需要重构保存与发布机制，使版本号仅在发布时生成，配置保存不触发版本创建，并在编辑页面添加发布按钮。

## What Changes
- **BREAKING** 移除配置保存时自动创建版本的逻辑
- **BREAKING** 版本号生成时机从"保存"改为"发布"
- 新增工作流编辑页面"发布"按钮
- 修改保存逻辑：仅保存流程定义快照，不创建版本
- 新增发布逻辑：发布时创建版本并生成版本号

## Impact
- Affected specs: 工作流保存机制、版本管理机制、发布功能
- Affected code:
  - 前端: `WorkflowEditor.vue`, `useFlowActions.ts`, `workflow.ts`, `workflow-version.ts`, `workflow-snapshot.ts`
  - 后端: `workflow.service.ts`, `workflow-version.service.ts`, `workflow-snapshot.service.ts`, `workflow.controller.ts`

## ADDED Requirements

### Requirement: 编辑页面发布按钮
系统 SHALL 在工作流编辑页面提供"发布"按钮，允许用户在编辑完成后直接发布工作流。

#### Scenario: 发布按钮显示
- **WHEN** 用户打开工作流编辑页面
- **AND** 工作流处于草稿状态
- **THEN** 在工具栏显示"发布"按钮
- **AND** 按钮样式与现有界面风格保持一致

#### Scenario: 发布按钮位置
- **WHEN** 用户查看工作流编辑页面工具栏
- **THEN** "发布"按钮应位于"保存"按钮右侧
- **AND** 按钮使用醒目的主题色

#### Scenario: 发布操作执行
- **WHEN** 用户点击"发布"按钮
- **THEN** 系统先自动保存当前流程定义
- **AND** 创建新版本并生成版本号
- **AND** 更新工作流状态为"已发布"
- **AND** 显示发布成功提示

### Requirement: 配置保存不创建版本
系统 SHALL 在配置保存时仅保存流程定义快照，不创建新版本。

#### Scenario: 配置保存操作
- **WHEN** 用户修改节点配置
- **AND** 系统自动保存或用户手动保存
- **THEN** 系统仅保存流程定义快照
- **AND** 不创建新版本记录
- **AND** 不更新版本号

#### Scenario: 手动保存操作
- **WHEN** 用户点击"保存"按钮
- **THEN** 系统保存当前流程定义快照
- **AND** 不创建新版本
- **AND** 显示保存成功提示

### Requirement: 发布时创建版本
系统 SHALL 在发布操作时创建新版本并生成版本号。

#### Scenario: 发布创建版本
- **WHEN** 用户执行发布操作
- **THEN** 系统创建新版本记录
- **AND** 自动生成递增版本号
- **AND** 保存当前流程定义为快照
- **AND** 更新工作流当前版本号

#### Scenario: 已发布工作流再次发布
- **WHEN** 用户对已发布的工作流进行修改并再次发布
- **THEN** 系统创建新版本
- **AND** 版本号递增
- **AND** 更新工作流状态保持"已发布"

### Requirement: 单元测试覆盖
系统 SHALL 为所有功能调整提供完整的单元测试用例。

#### Scenario: 前端测试覆盖
- **WHEN** 执行前端单元测试
- **THEN** 配置保存逻辑测试通过
- **AND** 发布按钮渲染测试通过
- **AND** 发布操作流程测试通过

#### Scenario: 后端测试覆盖
- **WHEN** 执行后端单元测试
- **THEN** 发布时版本创建测试通过
- **AND** 保存不创建版本测试通过

## MODIFIED Requirements

### Requirement: 工作流保存操作
系统 SHALL 在保存操作时仅保存流程定义快照，不创建版本记录。

#### Scenario: 保存流程定义
- **WHEN** 用户执行保存操作
- **THEN** 系统保存当前流程定义到快照表
- **AND** 快照关联当前工作流
- **AND** 不创建版本记录
- **AND** 不更新工作流版本号

### Requirement: 版本号生成机制
系统 SHALL 仅在发布操作时生成版本号。

#### Scenario: 发布时版本号生成
- **WHEN** 用户发布工作流
- **THEN** 系统查询该工作流的最新版本号
- **AND** 生成新版本号（最新版本号 + 1）
- **AND** 创建版本记录
- **AND** 更新工作流当前版本号

### Requirement: 发布功能入口
系统 SHALL 提供两个发布入口：列表页面和编辑页面。

#### Scenario: 列表页面发布
- **WHEN** 用户在工作流列表页面
- **AND** 工作流处于草稿状态
- **THEN** 显示"发布"操作按钮

#### Scenario: 编辑页面发布
- **WHEN** 用户在工作流编辑页面
- **AND** 工作流处于草稿状态
- **THEN** 在工具栏显示"发布"按钮

## REMOVED Requirements

### Requirement: 保存时自动创建版本
**Reason**: 版本号应在发布时生成，保存操作不应创建版本
**Migration**: 现有版本数据保留，新保存操作不再创建版本

#### 移除内容清单
1. **前端保存逻辑**
   - WorkflowEditor.vue: handleSave 函数中移除版本创建逻辑
   - useFlowActions.ts: 移除保存时的版本创建调用

2. **后端保存逻辑**
   - workflow-version.service.ts: 保存操作不再调用版本创建
