# 类型自动转换机制规格

## Why
当用户在下游节点选择上游节点的属性作为数据来源时，如果下游节点当前设置的类型与上游属性类型不匹配（例如下游为 number，上游为 string），会导致数据类型不一致问题。需要实现类型自动转换机制，确保上下游数据类型匹配一致。

## What Changes
- 在选择上游节点属性时，自动检测上游属性的数据类型
- 当上游属性类型为 string 且下游节点类型为 number 时，自动将下游类型转换为 string
- 扩展支持所有不兼容类型场景（string/number/boolean 之间）
- 覆盖所有相关组件：OutputVariableItem、ValueSourceSelector

## Impact
- Affected specs: 变量类型选择、属性引用
- Affected code:
  - `src/components/OutputVariableItem.vue` - 输出变量项选择上游属性时自动转换类型
  - `src/components/ValueSourceSelector.vue` - 值来源选择器选择上游属性时传递类型信息
  - `src/composables/useUpstreamNodes.ts` - 可能需要增强类型获取逻辑

---

## ADDED Requirements

### Requirement: 类型自动转换
系统 SHALL 在用户选择上游节点属性时，自动检测并转换下游节点的类型，确保类型匹配。

#### 转换规则
- 当上游属性类型为 string，下游类型为 number/boolean 时 → 自动转换为 string
- 当上游属性类型为 number，下游类型为 string/boolean 时 → 自动转换为 number
- 当上游属性类型为 boolean，下游类型为 string/number 时 → 自动转换为 boolean
- 当上游属性类型为 any 时 → 不进行转换
- 当上游属性类型为 object/array 时 → 不进行转换（复杂类型需手动处理）

#### Scenario: string 类型自动转换
- **GIVEN** 下游节点变量类型设置为 number
- **WHEN** 用户选择上游节点的 string 类型属性
- **THEN** 下游节点变量类型自动转换为 string

#### Scenario: number 类型自动转换
- **GIVEN** 下游节点变量类型设置为 string
- **WHEN** 用户选择上游节点的 number 类型属性
- **THEN** 下游节点变量类型自动转换为 number

#### Scenario: 类型相同时不转换
- **GIVEN** 下游节点变量类型设置为 string
- **WHEN** 用户选择上游节点的 string 类型属性
- **THEN** 类型保持不变

#### Scenario: any 类型不触发转换
- **GIVEN** 下游节点变量类型设置为 number
- **WHEN** 用户选择上游节点的 any 类型属性
- **THEN** 类型保持不变

### Requirement: 单元测试覆盖
系统 SHALL 提供完整的单元测试覆盖类型自动转换功能。

#### 测试场景
- string → number 转换
- number → string 转换
- boolean → string/number 转换
- 类型相同不转换
- any 类型不触发转换
- object/array 类型不触发转换

---

## MODIFIED Requirements

### Requirement: OutputVariableItem.vue 选择属性逻辑
**现有需求**：选择上游属性时更新 sourceNodeId 和 sourceFieldPath
**修改后**：选择上游属性时同时检测类型并自动转换

### Requirement: ValueSourceSelector.vue 选择属性逻辑
**现有需求**：选择上游属性时更新 sourceNodeId 和 sourceFieldPath
**修改后**：选择上游属性时传递上游属性类型信息，供父组件处理类型转换
