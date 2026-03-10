# 修复工作流版本验证错误 Spec

## Why
当新增工作流并保存后，链接开始节点和结束节点，点击运行时报错"版本 1 不属于工作流 xxx"。这是因为后端在查询版本时只使用了 `versionNumber` 作为查询条件，没有同时使用 `workflowId`，导致查询可能返回其他工作流的版本记录。

## What Changes
- 修改 `workflow-execution.service.ts` 中的版本查询逻辑，同时使用 `workflowId` 和 `versionNumber` 作为查询条件

## Impact
- Affected code:
  - `backend/src/modules/workflow-execution/workflow-execution.service.ts` - 修复版本查询逻辑

## ADDED Requirements

### Requirement: 版本查询必须同时使用工作流ID和版本号
系统 SHALL 在查询工作流版本时同时使用 `workflowId` 和 `versionNumber` 作为查询条件，确保返回正确工作流的版本记录。

#### Scenario: 执行工作流时验证版本
- **WHEN** 用户点击运行工作流
- **AND** 后端创建执行记录
- **THEN** 系统使用 `workflowId` 和 `versionNumber` 联合查询版本
- **AND** 返回正确工作流的版本记录
- **AND** 执行正常启动

#### Scenario: 多个工作流存在相同版本号
- **GIVEN** 工作流A有版本号1
- **AND** 工作流B有版本号1
- **WHEN** 用户运行工作流B的版本1
- **THEN** 系统正确返回工作流B的版本1记录
- **AND** 不会返回工作流A的版本1记录

## MODIFIED Requirements

### Requirement: 工作流执行服务版本查询逻辑
修改 `workflow-execution.service.ts` 的 `create` 方法中的版本查询逻辑。

**原有行为**：只使用 `versionNumber` 查询版本
```typescript
const version = await this.versionRepository.findOne({
  where: { versionNumber: createDto.versionNumber },
});
```

**修改后行为**：同时使用 `workflowId` 和 `versionNumber` 查询版本
```typescript
const version = await this.versionRepository.findOne({
  where: { 
    workflowId: workflowId,
    versionNumber: createDto.versionNumber 
  },
});
```
