# 移除归档功能规范

## Why
系统需要简化工作流状态管理，仅保留"草稿"和"已发布"两个核心状态，移除"归档"状态及相关功能，使界面更加简洁，减少用户操作复杂度。

## What Changes
- **BREAKING** 移除 `archived` 状态，WorkflowStatus 类型从三个值变为两个值（draft, published）
- 移除前端归档按钮、筛选选项及相关UI元素
- 移除后端归档API端点及服务方法
- 移除归档相关的单元测试用例
- 更新API文档，删除归档相关接口说明

## Impact
- Affected specs: 工作流状态管理、工作流列表筛选、工作流操作按钮
- Affected code:
  - 前端: `WorkflowList.vue`, `WorkflowEditor.vue`, `workflow.ts`, `api.ts`, `index.ts`
  - 后端: `workflow.entity.ts`, `workflow.controller.ts`, `workflow.service.ts`, `workflow.service.spec.ts`
  - 文档: `API.md`

## ADDED Requirements
无新增需求

## MODIFIED Requirements

### Requirement: 工作流状态管理
系统 SHALL 仅支持两种工作流状态：
- `draft`: 草稿状态，工作流正在编辑中
- `published`: 已发布状态，工作流可以被执行

#### Scenario: 状态筛选
- **WHEN** 用户在列表页面筛选工作流状态
- **THEN** 系统仅显示"全部状态"、"草稿"、"已发布"三个选项

#### Scenario: 发布操作
- **WHEN** 用户发布草稿状态的工作流
- **THEN** 工作流状态变更为"已发布"
- **AND** 不再提供归档选项

### Requirement: 工作流操作按钮
系统 SHALL 根据工作流状态显示相应操作按钮：
- 草稿状态：显示"编辑"和"发布"按钮
- 已发布状态：显示"编辑"按钮

#### Scenario: 草稿状态操作
- **WHEN** 工作流处于草稿状态
- **THEN** 显示"编辑"和"发布"按钮
- **AND** 不显示归档按钮

#### Scenario: 已发布状态操作
- **WHEN** 工作流处于已发布状态
- **THEN** 显示"编辑"按钮
- **AND** 不显示归档按钮

## REMOVED Requirements

### Requirement: 归档功能
**Reason**: 简化系统状态管理，减少用户操作复杂度
**Migration**: 已归档的工作流数据保留在数据库中，状态字段值需手动迁移或保持不变（不影响系统运行）

#### 移除内容清单
1. **前端UI元素**
   - WorkflowList.vue: 移除"已归档"筛选选项
   - WorkflowList.vue: 移除归档操作按钮
   - WorkflowEditor.vue: 移除归档状态显示

2. **前端API**
   - workflow.ts: 移除 archive API 方法

3. **前端类型定义**
   - api.ts: WorkflowStatus 移除 'archived' 值
   - index.ts: WorkflowStatus 移除 'archived' 值

4. **后端实体**
   - workflow.entity.ts: WorkflowStatus 枚举移除 ARCHIVED

5. **后端控制器**
   - workflow.controller.ts: 移除 /workflow/:id/archive 端点

6. **后端服务**
   - workflow.service.ts: 移除 archive 方法

7. **单元测试**
   - workflow.service.spec.ts: 移除 archive 相关测试用例

8. **API文档**
   - API.md: 移除归档接口文档
