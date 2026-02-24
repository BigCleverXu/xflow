# 清理节点类型 Spec

## Why
项目需要精简节点类型，只保留逻辑节点、开始节点、结束节点和HTTP请求节点，删除其余所有类型的节点，以减少代码复杂度和维护成本。

## What Changes
- **BREAKING** 删除所有输入节点类型（http-input, mqtt-input, inject-input）
- **BREAKING** 删除所有处理节点类型（function-process, template-process, convert-process）
- **BREAKING** 删除所有存储节点类型（file-storage, database-storage, context-storage）
- **BREAKING** 删除部分输出节点类型（mqtt-output, debug-output），保留 http-request
- 删除对应的执行器函数
- 删除对应的配置模式
- 删除对应的常量映射
- 删除对应的使用指南
- 删除对应的测试文件
- 删除示例文件
- 清理注册表中的相关类别

## Impact
- Affected specs: 节点系统规范
- Affected code:
  - `src/nodes/input/index.ts` - 删除
  - `src/nodes/process/index.ts` - 删除
  - `src/nodes/storage/index.ts` - 删除
  - `src/nodes/output/index.ts` - 修改（保留 http-request）
  - `src/nodes/executors/index.ts` - 删除相关执行器
  - `src/nodes/index.ts` - 删除导入
  - `src/nodes/registry.ts` - 删除类别
  - `src/config/nodeConfigSchemas.ts` - 删除配置
  - `src/config/nodeConstants.ts` - 删除映射
  - `src/config/nodeUsageGuides.ts` - 删除指南
  - `src/composables/useNodeConfig.ts` - 删除相关代码
  - `src/nodes/test/InputNodes.test.ts` - 删除
  - `src/nodes/test/ProcessNodes.test.ts` - 删除
  - `src/nodes/test/StorageNodes.test.ts` - 删除
  - `src/nodes/test/OutputNodes.test.ts` - 修改
  - `src/nodes/examples/sample-flow.json` - 删除

## ADDED Requirements
无新增需求

## MODIFIED Requirements
### Requirement: 节点分类
系统节点分类修改为：

| 类别     | ID      | 颜色    | 节点                               |
| -------- | ------- | ------- | ---------------------------------- |
| 基础节点 | custom  | #8c8c8c | start-node, end-node               |
| 逻辑节点 | logic   | #fa8c16 | condition-logic, switch-logic, delay-logic |
| 输出节点 | output  | #722ed1 | http-request                       |

## REMOVED Requirements
### Requirement: 输入节点类型
**Reason**: 项目精简，不再需要输入节点类型
**Migration**: 移除 http-input, mqtt-input, inject-input 及相关代码

### Requirement: 处理节点类型
**Reason**: 项目精简，不再需要处理节点类型
**Migration**: 移除 function-process, template-process, convert-process 及相关代码

### Requirement: 存储节点类型
**Reason**: 项目精简，不再需要存储节点类型
**Migration**: 移除 file-storage, database-storage, context-storage 及相关代码

### Requirement: 部分输出节点类型
**Reason**: 项目精简，只保留 HTTP 请求节点
**Migration**: 移除 mqtt-output, debug-output，保留 http-request
