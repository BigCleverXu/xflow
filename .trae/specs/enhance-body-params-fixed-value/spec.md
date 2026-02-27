# HTTP请求体参数支持固定值配置 Spec

## Why
当前HTTP请求节点的请求体参数编辑器只支持选择上游节点属性作为值来源，无法设置固定值。用户在某些场景下需要混合使用节点属性和固定值，因此需要增加固定值配置功能。

## What Changes
- 扩展 `BodyParamMapping` 类型，添加固定值相关字段
- 在Value列添加切换按钮，支持在"节点属性"和"固定值"两种模式间切换
- 固定值模式下提供输入框让用户输入固定值
- 修改HTTP请求执行器，支持解析固定值

## Impact
- Affected specs: http-body-params-selector
- Affected code:
  - `src/types/model/node.ts` - 扩展BodyParamMapping类型
  - `src/components/BodyParamsEditor.vue` - 添加固定值输入功能
  - `src/nodes/executors/index.ts` - 支持固定值解析

## ADDED Requirements

### Requirement: 固定值模式支持
请求体参数编辑器必须支持固定值配置模式。

#### Scenario: 切换到固定值模式
- **WHEN** 用户点击Value列的模式切换按钮
- **THEN** 参数从节点属性模式切换到固定值模式，显示输入框

#### Scenario: 输入固定值
- **WHEN** 用户在固定值模式下输入文本
- **THEN** 固定值被保存到参数配置中

#### Scenario: 切换回节点属性模式
- **WHEN** 用户在固定值模式下点击切换按钮
- **THEN** 参数切换回节点属性模式，清空固定值

### Requirement: 类型定义扩展
BodyParamMapping类型必须支持固定值配置。

#### Scenario: 类型字段
- **WHEN** 定义BodyParamMapping接口
- **THEN** 包含valueType字段用于区分'node'和'fixed'两种模式

#### Scenario: 固定值字段
- **WHEN** valueType为'fixed'时
- **THEN** 使用fixedValue字段存储固定值

### Requirement: 执行器支持固定值
HTTP请求执行器必须正确解析固定值配置。

#### Scenario: 解析固定值
- **WHEN** 参数的valueType为'fixed'
- **THEN** 执行器使用fixedValue作为参数值

#### Scenario: 解析节点属性
- **WHEN** 参数的valueType为'node'或未指定
- **THEN** 执行器从上游节点输出中获取值

## MODIFIED Requirements

### Requirement: BodyParamMapping类型定义
扩展BodyParamMapping接口，添加固定值支持。

**原实现：**
```typescript
export interface BodyParamMapping {
  id: string
  key: string
  sourceNodeId: string
  sourceFieldPath?: string
}
```

**新实现：**
```typescript
export interface BodyParamMapping {
  id: string
  key: string
  valueType: 'node' | 'fixed'
  sourceNodeId?: string
  sourceFieldPath?: string
  fixedValue?: string
}
```

### Requirement: Value列UI
修改Value列，支持模式切换和固定值输入。

**原实现：** 只有节点属性选择器

**新实现：** 
- 模式切换按钮（图标切换）
- 节点属性模式：级联选择器
- 固定值模式：输入框

## REMOVED Requirements
无移除的需求。
