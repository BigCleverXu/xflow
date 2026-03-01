# 删除"file"下拉类型 Spec

## Why
系统中存在"file"数据类型选项，但该类型在当前工作流系统中未被实际使用或支持。为了简化系统、减少维护成本并避免用户混淆，需要彻底移除该数据类型选项。

## What Changes
- 从DataType枚举中移除FILE类型
- 从所有数据类型选项列表中移除file选项
- 从所有类型标签映射中移除file相关映射
- 从所有类型颜色/样式映射中移除file相关映射
- 从所有类型图标映射中移除file相关映射
- 从组件模板中移除file类型的特殊处理逻辑
- 从测试文件中移除file相关的测试用例（如有）

## Impact
- Affected specs: 数据类型系统
- Affected code:
  - `src/types/model/node.ts` - 核心类型定义
  - `src/config/nodeConstants.ts` - 配置常量
  - `src/components/ValueSourceSelector.vue` - 值来源选择器组件
  - `src/components/InputVariablesDialog.vue` - 输入变量对话框组件
  - `src/utils/typeUtils.ts` - 类型工具函数
  - `src/utils/dataTypeHelpers.ts` - 数据类型辅助函数
  - `src/nodes/output/views.ts` - HTTP请求节点视图
  - `src/nodes/base/BaseNodeViews.ts` - 基础节点视图

## ADDED Requirements
### Requirement: 移除FILE数据类型
系统 SHALL 不再提供"file"作为可选的数据类型选项。

#### Scenario: 数据类型选择器不显示file选项
- **WHEN** 用户在任何数据类型选择器中选择类型
- **THEN** 选项列表中不应包含"文件 (File)"或"file"选项

#### Scenario: 类型标签映射不包含file
- **WHEN** 系统渲染任何数据类型标签
- **THEN** 不应存在file类型的标签映射

#### Scenario: 类型颜色映射不包含file
- **WHEN** 系统渲染任何数据类型样式
- **THEN** 不应存在file类型的颜色/样式映射

## MODIFIED Requirements
### Requirement: 数据类型枚举
DataType枚举 SHALL 只包含以下类型：ANY, STRING, NUMBER, BOOLEAN, OBJECT, ARRAY, NULL, UNDEFINED

### Requirement: 数据类型选项列表
DATA_TYPE_OPTIONS SHALL 只包含以下选项：string, number, boolean, object, array, any

## REMOVED Requirements
### Requirement: FILE数据类型
**Reason**: 该类型在系统中未被实际使用或支持
**Migration**: 已使用file类型的节点数据将显示为默认类型（any），不会影响现有工作流的执行
