# 工作流创建时自动添加默认节点

## Why
新创建的工作流快照是空的 `{ nodes: [], edges: [] }`，没有包含必需的开始节点和结束节点，导致用户需要手动添加这些基础节点，影响用户体验和工作流结构完整性。

## What Changes
- 后端创建工作流时，快照的 definition 应包含默认的开始节点和结束节点
- 节点位置应合理分布（开始节点在左侧，结束节点在右侧）

## Impact
- Affected code:
  - `backend/src/modules/workflow/workflow.service.ts` - create 方法中的快照初始化

## ADDED Requirements

### Requirement: 工作流创建时自动添加默认节点
系统 SHALL 在创建新工作流时自动添加开始节点和结束节点。

#### Scenario: 用户创建新工作流
- **WHEN** 用户创建一个新工作流
- **THEN** 系统应创建工作流记录
- **AND** 快照 definition 应包含开始节点（type: 'start-node'）
- **AND** 快照 definition 应包含结束节点（type: 'end-node'）
- **AND** 开始节点应位于画布左侧
- **AND** 结束节点应位于画布右侧

## MODIFIED Requirements

### Requirement: 工作流创建流程
创建工作流时，系统 SHALL 同时创建包含默认节点的快照。

**原有实现**:
```typescript
const snapshot = queryRunner.manager.create(WorkflowSnapshot, {
  workflowId: savedWorkflow.id,
  versionId: savedVersion.id,
  definition: { nodes: [], edges: [] }
})
```

**修改后**:
```typescript
const defaultDefinition = {
  nodes: [
    {
      id: 'start-node-default',
      type: 'start-node',
      x: 200,
      y: 300,
      text: '开始',
      properties: {
        data: '',
        text: '开始'
      }
    },
    {
      id: 'end-node-default',
      type: 'end-node',
      x: 600,
      y: 300,
      text: '结束',
      properties: {
        data: '',
        text: '结束'
      }
    }
  ],
  edges: []
}

const snapshot = queryRunner.manager.create(WorkflowSnapshot, {
  workflowId: savedWorkflow.id,
  versionId: savedVersion.id,
  definition: defaultDefinition
})
```

## Reference
前端默认节点创建逻辑参考：[flowUtils.ts:180-216](file:///Users/jackxu/Desktop/code/vue/workflow/src/utils/flowUtils.ts#L180-L216)
