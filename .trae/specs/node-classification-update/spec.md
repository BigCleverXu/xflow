# 节点分类重新设计规格

## Why
当前项目节点分类存在以下问题：
1. `custom`（基础节点）分类存在但无节点使用
2. `output`（输出节点）分类命名不够明确，HTTP请求节点放在此处语义不够清晰
3. 逻辑节点命名使用 `-logic` 后缀冗余
4. 需要建立更清晰的分类体系，支持未来扩展

## What Changes

### 分类结构调整
| 原分类ID | 新分类ID | 新分类名 |
|---------|---------|---------|
| start | start | 开始节点 |
| end | end | 结束节点 |
| custom | (移除) | - |
| logic | flow | 流程控制 |
| output | http | HTTP服务 |

### 节点类型重命名
| 原类型 | 新类型 |
|-------|-------|
| http-request | http-node |
| condition-logic | condition-node |
| switch-logic | switch-node |
| delay-logic | delay-node |

### 文件夹结构调整
- `src/nodes/output/` → `src/nodes/http/`
- `src/nodes/logic/` → `src/nodes/flow/`

### 类名重命名
| 原类名 | 新类名 |
|-------|-------|
| HttpRequestNodeModel | HttpNodeModel |
| HttpRequestNodeView | HttpNodeView |
| ConditionLogicNodeModel | ConditionNodeModel |
| ConditionLogicNodeView | ConditionNodeView |
| SwitchLogicNodeModel | SwitchNodeModel |
| SwitchLogicNodeView | SwitchNodeView |
| DelayLogicNodeModel | DelayNodeModel |
| DelayLogicNodeView | DelayNodeView |

### 注册类型重命名
| 原注册类型 | 新注册类型 |
|-----------|-----------|
| http-request | http-node |
| condition-logic | condition-node |
| switch-logic | switch-node |
| delay-logic | delay-node |

### 执行器重命名
| 原执行器名 | 新执行器名 |
|-----------|-----------|
| executeHttpRequestNode | executeHttpNode |
| executeConditionNode | executeConditionNode |
| executeSwitchNode | executeSwitchNode |
| executeDelayNode | executeDelayNode |

## Impact

### 受影响的配置文件
- `src/config/nodeCategories.ts` - 分类定义
- `src/config/nodeTypes.ts` - 节点类型映射
- `src/config/nodeLibrary.ts` - 节点库注册
- `src/config/nodeConfigSchemas.ts` - 节点配置schema
- `src/config/nodeConstants.ts` - 节点常量
- `src/config/nodeUsageGuides.ts` - 节点使用指南

### 受影响的节点实现
- `src/nodes/output/` → `src/nodes/http/`
- `src/nodes/logic/` → `src/nodes/flow/`

### 受影响的执行器
- `src/nodes/executors/nodes/httpRequestNode.ts` → `src/nodes/executors/nodes/httpNode.ts`
- `src/nodes/executors/nodes/conditionNode.ts`
- `src/nodes/executors/nodes/switchNode.ts`
- `src/nodes/executors/nodes/delayNode.ts`

### 受影响的其他文件
- `src/nodes/index.ts` - 导出更新
- `src/composables/useFlowExecutor.ts` - 执行器引用
- `src/composables/useUpstreamNodes.ts` - 节点类型引用
- `src/composables/useNodeConfig.ts` - 配置引用

## ADDED Requirements

### Requirement: 新分类体系的完整支持
系统应支持以下分类结构：
- `start`: 开始节点
- `end`: 结束节点
- `http`: HTTP服务节点
- `flow`: 流程控制节点

#### Scenario: 新增节点使用新分类
- **WHEN** 开发者添加新的HTTP类型节点
- **THEN** 节点应注册在 `http` 分类下，类型名称以 `-node` 结尾

## MODIFIED Requirements

### Requirement: 节点类型命名规范
所有节点类型应使用统一的命名规范：
- 基础格式：`<功能名>-node`
- 示例：`http-node`, `condition-node`, `switch-node`, `delay-node`

### Requirement: 分类目录结构
节点实现应按分类存放在独立目录：
- `src/nodes/http/` - HTTP相关节点
- `src/nodes/flow/` - 流程控制相关节点

## REMOVED Requirements

### Requirement: custom 分类
**Reason**: 当前无节点使用此分类，未来如有需要可通过新增分类实现
**Migration**: 移除 nodeCategories.ts 中的 custom 分类定义

### Requirement: -logic 后缀命名
**Reason**: 冗余且不符合简洁命名规范
**Migration**: 重命名为 `-node` 后缀，与项目其他节点保持一致
