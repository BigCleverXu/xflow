# 开始节点输入变量管理功能增强 Spec

## Why
当前开始节点仅支持单个初始数据输入（textarea字段），无法满足复杂工作流场景下需要多个独立输入变量、类型约束和对象嵌套结构的需求。需要增强开始节点的输入变量管理能力，支持多变量、类型选择、嵌套对象和必填设置。

## What Changes
- 新增输入变量管理功能，支持添加、编辑、删除多个独立输入变量
- 新增变量类型选择系统，支持 String、Number、Array、Object、File 五种类型
- 新增对象类型变量的层级结构支持，允许嵌套子属性配置
- 新增变量必填性设置功能
- **BREAKING**: 开始节点 `properties.data` 字段将被 `properties.inputVariables` 替换

## Impact
- Affected specs: 开始节点配置面板、节点属性数据结构
- Affected code:
  - `src/components/NodeConfig.vue` - 节点配置面板组件
  - `src/nodes/base/StartNodeModel.ts` - 开始节点模型
  - `src/types/model/node.ts` - 数据类型定义

## ADDED Requirements

### Requirement: 输入变量管理
系统 SHALL 为开始节点提供可扩展的输入变量管理功能。

#### Scenario: 添加输入变量
- **WHEN** 用户点击"添加变量"按钮（"+"图标）
- **THEN** 系统创建一个新的输入变量项，包含名称输入框、类型选择器、必填复选框和删除按钮

#### Scenario: 删除输入变量
- **WHEN** 用户点击变量项的删除按钮
- **THEN** 系统移除该变量项，并更新变量列表

#### Scenario: 编辑变量名称
- **WHEN** 用户在变量名称输入框中输入文本
- **THEN** 系统更新该变量的名称属性

### Requirement: 变量类型选择
系统 SHALL 为每个输入变量提供类型选择功能。

#### Scenario: 选择变量类型
- **WHEN** 用户点击类型选择下拉菜单
- **THEN** 系统显示可选类型列表：String（字符串）、Number（数字）、Array（数组）、Object（对象）、File（文件）

#### Scenario: 默认类型
- **WHEN** 创建新的输入变量
- **THEN** 系统默认选中 String 类型

### Requirement: 对象类型层级结构
系统 SHALL 为 Object 类型的变量提供子属性配置功能。

#### Scenario: 显示子属性配置区域
- **WHEN** 用户将变量类型选择为 Object
- **THEN** 系统显示该变量的子属性配置区域，包含"添加子属性"按钮

#### Scenario: 添加子属性
- **WHEN** 用户点击"添加子属性"按钮
- **THEN** 系统在该对象变量下创建一个新的子属性项，支持名称、类型、必填设置

#### Scenario: 子属性类型选择
- **WHEN** 用户为子属性选择类型
- **THEN** 系统支持与顶级变量相同的类型选择（String、Number、Array、Object、File）

#### Scenario: 嵌套对象支持
- **WHEN** 用户将子属性类型选择为 Object
- **THEN** 系统递归显示更深层的子属性配置区域，支持多级嵌套

#### Scenario: 可视化层级展示
- **WHEN** 显示对象类型的子属性时
- **THEN** 系统使用缩进方式展示层级关系

### Requirement: 变量必填性设置
系统 SHALL 为每个变量提供必填性设置功能。

#### Scenario: 设置必填
- **WHEN** 用户勾选变量的"必填"复选框
- **THEN** 系统将该变量标记为必填，并在变量名称旁显示红色星号（*）

#### Scenario: 取消必填
- **WHEN** 用户取消勾选变量的"必填"复选框
- **THEN** 系统移除该变量的必填标记

## MODIFIED Requirements

### Requirement: 开始节点数据结构
开始节点的属性数据结构 SHALL 支持多输入变量配置。

#### 原有结构
```typescript
{
  text: string,
  data: string  // 单个初始数据
}
```

#### 新结构
```typescript
{
  text: string,
  inputVariables: InputVariable[]  // 输入变量数组
}

interface InputVariable {
  id: string           // 唯一标识
  name: string         // 变量名称
  type: DataType       // 变量类型
  required: boolean    // 是否必填
  children?: InputVariable[]  // 子属性（仅Object类型）
}
```

### Requirement: 数据类型枚举
DataType 枚举 SHALL 新增 FILE 类型。

```typescript
export enum DataType {
  STRING = 'string',
  NUMBER = 'number',
  BOOLEAN = 'boolean',
  OBJECT = 'object',
  ARRAY = 'array',
  FILE = 'file',    // 新增
  ANY = 'any'
}
```
