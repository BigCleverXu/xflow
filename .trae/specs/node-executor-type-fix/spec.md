# 节点执行器类型名称修复 Spec

## Why

后端节点执行器注册时使用的类型名称（如 `switch`、`condition`、`http`）与实际节点类型（如 `switch-node`、`condition-node`、`http-node`）不匹配，导致执行器无法被正确找到，节点被跳过执行，所有分支都进入第一个端口。

## What Changes

- 修复所有节点执行器的注册类型名称，使其与实际节点类型一致
- 统一使用带 `-node` 后缀的类型名称

## Impact

- Affected specs: 工作流执行引擎
- Affected code:
  - `backend/src/modules/workflow/executors/nodes/switch-node.executor.ts`
  - `backend/src/modules/workflow/executors/nodes/condition-node.executor.ts`
  - `backend/src/modules/workflow/executors/nodes/http-node.executor.ts`
  - `backend/src/modules/workflow/executors/nodes/delay-node.executor.ts`
  - `backend/src/modules/workflow/executors/nodes/start-node.executor.ts`
  - `backend/src/modules/workflow/executors/nodes/end-node.executor.ts`

## ADDED Requirements

### Requirement: 节点执行器类型名称一致性

节点执行器注册的类型名称 SHALL 与前端定义的节点类型完全一致。

#### Scenario: 开关节点执行器注册

- **GIVEN** 前端定义的节点类型为 `switch-node`
- **WHEN** 后端注册开关节点执行器
- **THEN** 使用 `type: 'switch-node'` 进行注册

#### Scenario: 条件节点执行器注册

- **GIVEN** 前端定义的节点类型为 `condition-node`
- **WHEN** 后端注册条件节点执行器
- **THEN** 使用 `type: 'condition-node'` 进行注册

#### Scenario: HTTP 节点执行器注册

- **GIVEN** 前端定义的节点类型为 `http-node`
- **WHEN** 后端注册 HTTP 节点执行器
- **THEN** 使用 `type: 'http-node'` 进行注册

## MODIFIED Requirements

### Requirement: 节点执行器注册

修改所有节点执行器的注册代码，使用正确的类型名称：

| 执行器文件                 | 当前类型    | 修正类型         |
| -------------------------- | ----------- | ---------------- |
| switch-node.executor.ts    | `switch`    | `switch-node`    |
| condition-node.executor.ts | `condition` | `condition-node` |
| http-node.executor.ts      | `http`      | `http-node`      |
| delay-node.executor.ts     | `delay`     | `delay-node`     |
| start-node.executor.ts     | `start`     | `start-node`     |
| end-node.executor.ts       | `end`       | `end-node`       |

## REMOVED Requirements

无
