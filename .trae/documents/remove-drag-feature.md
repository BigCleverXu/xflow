# 移除变量编辑器拖拽功能计划

## 背景
当前变量编辑器（输入变量和输出变量）使用 `vuedraggable` 组件实现拖拽排序功能，但用户认为此功能没有必要，需要移除。

## 涉及文件

### 需要修改的文件
1. **`src/components/InputVariablesEditor.vue`**
   - 移除 `vuedraggable` 导入
   - 将 `<draggable>` 组件替换为普通 `<div>` 循环渲染

2. **`src/components/OutputVariablesEditor.vue`**
   - 移除 `vuedraggable` 导入
   - 将 `<draggable>` 组件替换为普通 `<div>` 循环渲染

3. **`src/components/InputVariableItem.vue`**
   - 移除 `GripVertical` 图标导入
   - 移除 `showDragHandle` prop
   - 移除拖拽手柄相关的模板代码

4. **`src/components/OutputVariableItem.vue`**
   - 移除 `GripVertical` 图标导入
   - 移除 `showDragHandle` prop
   - 移除拖拽手柄相关的模板代码

## 修改步骤

### Step 1: 修改 InputVariablesEditor.vue
- 移除 `import draggable from 'vuedraggable'`
- 将 `<draggable>` 替换为 `<div>` + `v-for`

### Step 2: 修改 OutputVariablesEditor.vue
- 移除 `import draggable from 'vuedraggable'`
- 将 `<draggable>` 替换为 `<div>` + `v-for`

### Step 3: 修改 InputVariableItem.vue
- 移除 `GripVertical` 图标导入
- 移除 `showDragHandle` prop 定义
- 移除模板中的拖拽手柄元素

### Step 4: 修改 OutputVariableItem.vue
- 移除 `GripVertical` 图标导入
- 移除 `showDragHandle` prop 定义
- 移除模板中的拖拽手柄元素

### Step 5: 验证
- 运行类型检查 `npm run lint`
- 运行单元测试 `npm run test:run`

## 预期结果
- 变量列表不再支持拖拽排序
- UI 更简洁，移除了不必要的拖拽手柄
- 减少 `vuedraggable` 依赖的使用（但保留依赖，因为其他地方可能使用）
