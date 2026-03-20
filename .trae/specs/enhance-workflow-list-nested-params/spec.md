# WorkflowList 参数显示嵌套对象优化

## Why

当前 `/Users/jackxu/Desktop/code/vue/workflow/src/views/WorkflowList.vue` 的参数显示功能仅能展示入参和出参的第一层数据。当参数类型为对象时，无法显示其内部的下级属性和结构，导致用户无法完整查看复杂参数的所有层级信息。

## What Changes

### 当前问题

1. 参数显示仅支持扁平结构
2. 嵌套对象类型无法展开显示内部属性
3. 用户无法查看完整的数据结构

### 优化方案

实现对嵌套对象的递归解析与展示：

1. **自动识别对象类型**：检测参数值是否为对象类型
2. **递归展开**：对嵌套对象进行递归解析，展示所有层级
3. **可折叠界面**：提供展开/折叠功能，避免信息过载
4. **清晰可读**：保持界面简洁，按层级缩进显示

### 代码位置

- `frontend/src/views/WorkflowList.vue`

## Impact

### 受影响的规格
- 工作流列表页面参数显示
- 入参/出参展示功能

### 受影响的代码
- `frontend/src/views/WorkflowList.vue` - 参数显示组件

---

## ADDED Requirements

### Requirement: 嵌套对象递归解析

系统 SHALL 提供嵌套对象的递归解析与展示功能：

#### Scenario: 显示嵌套对象参数
- **WHEN** 参数值为对象类型时
- **THEN** 自动展开显示对象内部的第一层属性
- **AND** 如果内部属性仍是对象，则继续展开显示其内部属性
- **AND** 直到所有层级都展示完毕

#### Scenario: 可折叠显示
- **WHEN** 对象层级较深时
- **THEN** 提供折叠/展开控制
- **AND** 用户可以自行控制显示或隐藏子级属性

#### Scenario: 数组类型处理
- **WHEN** 参数值为数组类型时
- **THEN** 显示数组长度和元素类型
- **AND** 如果数组元素是对象，则展开显示对象属性

---

## 技术实现细节

### UI 设计

```
参数名: {paramName}
├─ 属性1: {value1}
├─ 属性2: {value2}
│  └─ 子属性2.1: {value2.1}
└─ 属性3: {value3}
```

### 组件设计

```vue
<!-- 递归参数显示组件 -->
<template>
  <div class="param-item" :style="{ paddingLeft: depth * 16 + 'px' }">
    <span v-if="isObject(value)" class="toggle" @click="toggle">
      {{ isExpanded ? '▼' : '▶' }} {{ key }}:
    </span>
    <span v-else class="param-value">
      {{ key }}: {{ formatValue(value) }}
    </span>

    <template v-if="isObject(value) && isExpanded">
      <ParamItem
        v-for="(childValue, childKey) in value"
        :key="childKey"
        :param-key="childKey"
        :param-value="childValue"
        :depth="depth + 1"
      />
    </template>
  </div>
</template>
```

### 关键函数

1. `isObject(value)` - 判断值是否为对象类型
2. `formatValue(value)` - 格式化基础类型值
3. `toggle()` - 切换展开/折叠状态

---

## 验证标准

1. **功能验证**：嵌套对象能正确展开显示所有层级
2. **交互验证**：展开/折叠功能正常工作
3. **性能验证**：深层嵌套（10+层）不会导致性能问题
4. **兼容性验证**：不同参数结构都能正确显示