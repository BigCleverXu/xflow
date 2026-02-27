# 请求头配置交互优化 Spec

## Why
当前请求头配置（HeadersEditor）需要点击"编辑"按钮才能进入编辑模式，点击"完成"按钮才能退出编辑模式，交互繁琐。而请求体参数配置（BodyParamsEditor）无需点击编辑按钮，行始终处于可编辑状态，交互更流畅。需要将请求头配置的交互方式与请求体参数配置对齐。

## What Changes
- 移除 HeadersEditor 中的"编辑"和"完成"按钮
- 行始终处于可编辑状态，与 BodyParamsEditor 保持一致
- 简化代码逻辑，移除 editingId 状态管理

## Impact
- Affected specs: http-header-params-editor
- Affected code: `src/components/HeadersEditor.vue`

## ADDED Requirements
无

## MODIFIED Requirements
### Requirement: 请求头编辑器交互优化
HeadersEditor 组件的交互方式应与 BodyParamsEditor 保持一致。

**原实现：**
- 需要点击"编辑"按钮进入编辑模式
- 需要点击"完成"按钮退出编辑模式
- 通过 editingId 状态管理编辑状态

**新实现：**
- 无需点击编辑/完成按钮
- 行始终处于可编辑状态
- 直接在行内输入和选择
- 移除 editingId 相关逻辑

### Requirement: 模板结构简化
模板中的条件渲染 `v-if="editingId === header.id"` 应改为直接显示编辑控件。

**原实现：**
```vue
<div v-if="editingId === header.id">
  <!-- 编辑状态 -->
</div>
<span v-else>{{ header.fixedValue }}</span>
```

**新实现：**
```vue
<!-- 直接显示编辑控件，无需编辑按钮 -->
```

### Requirement: 操作列简化
操作列只保留删除按钮，移除编辑/完成按钮。

**原实现：**
```vue
<Button v-if="editingId === header.id" @click="finishEdit">完成</Button>
<Button v-else @click="startEdit(header.id)">编辑</Button>
<Button @click="deleteHeader(header.id)">删除</Button>
```

**新实现：**
```vue
<Button @click="deleteHeader(header.id)">删除</Button>
```

## REMOVED Requirements
### Requirement: editingId 状态管理
**Reason**: 不再需要编辑模式切换
**Migration**: 移除所有 editingId 相关代码
