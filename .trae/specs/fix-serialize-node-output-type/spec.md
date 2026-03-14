# 修复序列化节点输出类型显示

## Why
当前序列化节点的 `outputDataType` 设置为 `STRING`，导致其他节点选择序列化节点属性时，最顶级显示为 String 类型。实际上序列化节点输出的是一个对象 `{ outputData: string }`，顶级应该显示为 Object 类型，子属性 `outputData` 才是 String 类型。

## What Changes
- 将序列化节点的 `outputDataType` 从 `DataType.STRING` 改为 `DataType.OBJECT`
- 保持 `outputProperties` 中 `outputData` 的类型为 `DataType.STRING`

## Impact
- Affected specs: 序列化节点模型、属性选择器
- Affected code: `src/nodes/serialize/SerializeNodeModel.ts`

## ADDED Requirements

### Requirement: 序列化节点输出类型正确显示
系统应在属性选择器中正确显示序列化节点的输出类型层级。

#### Scenario: 属性选择器显示层级
- **WHEN** 其他节点选择序列化节点的属性
- **THEN** 顶级节点显示为 Object 类型
- **AND** 子属性 `outputData` 显示为 String 类型
- **AND** 属性选择器以树状结构展示

#### Scenario: 节点视图显示
- **WHEN** 序列化节点渲染到画布
- **THEN** 输出区域显示 `outputData [string]`
- **AND** 显示逻辑保持不变

## MODIFIED Requirements
无

## REMOVED Requirements
无
