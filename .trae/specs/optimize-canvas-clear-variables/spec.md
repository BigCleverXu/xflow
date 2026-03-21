# 清空画布变量同步清除 Spec

## Why
当前用户点击"清空画布"按钮时，系统仅清除了画布上的节点和连线，但开始节点和结束节点中已定义的输入/输出变量并未被清除。这导致用户在清空画布后，重新使用这些节点时仍会看到旧的变量定义，可能造成数据混乱或误用。

## What Changes
- 修改 `createClearedFlowData` 函数，重置开始节点的 `inputVariables` 为空数组
- 重置结束节点的 `outputVariables` 为空数组（如果存在）
- 重置开始/结束节点的 `data` 属性为空字符串
- 确保保留节点的必要属性（如 `text`、`type` 等）

## Impact
- Affected specs: 清空画布功能
- Affected code:
  - `src/utils/flowUtils.ts` - createClearedFlowData 函数
  - `src/composables/useFlowActions.ts` - handleClear 函数

## ADDED Requirements
### Requirement: 清空画布时同步清除变量定义
清空画布操作时，系统 SHALL 同步清除开始节点和结束节点中定义的所有输入/输出变量。

#### Scenario: 清空画布清除变量
- **GIVEN** 用户在开始节点定义了3个输入变量，在结束节点定义了2个输出变量
- **WHEN** 用户点击"清空画布"按钮并确认
- **THEN** 开始节点的 inputVariables 被重置为空数组
- **AND** 结束节点的 outputVariables 被重置为空数组
- **AND** 画布上的其他节点和连线被删除
- **AND** 开始节点和结束节点被保留

#### Scenario: 连续多次清空操作稳定性
- **GIVEN** 用户已执行过一次清空画布操作
- **WHEN** 用户再次点击"清空画布"按钮并确认
- **THEN** 操作正常执行，不会抛出错误
- **AND** 变量定义保持为空数组状态

#### Scenario: 清空后新建节点变量功能恢复
- **GIVEN** 用户已清空画布，开始/结束节点的变量定义为空
- **WHEN** 用户在清空后的画布上新建普通节点（如HTTP节点）
- **THEN** 该节点可以正常定义输入/输出变量
- **AND** 变量编辑器可以正常打开和保存

### Requirement: 清空画布性能要求
清空画布操作 SHALL 在 100ms 内完成，确保无性能瓶颈。

## MODIFIED Requirements
### Requirement: createClearedFlowData 函数行为
**修改前**: 保留节点的全部属性包括变量定义
**修改后**: 保留节点基本属性的同时，重置变量相关属性为空值
