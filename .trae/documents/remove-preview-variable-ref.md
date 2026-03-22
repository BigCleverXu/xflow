# 删除 ValueSourceSelector 预览变量引用功能计划

## 背景
ValueSourceSelector.vue 中集成了 NodeRefEditor 组件后，节点引用已经可以在 NodeRefEditor 中以可视化的 span 标签形式展示。因此，原有的"预览变量引用" Popover 功能变得冗余，可以移除。

## 待删除内容

### 1. 计算属性
- `hasVariableRef` (lines 107-110) - 检查 fixedValue 是否包含 `{{...}}`
- `previewText` (lines 112-124) - 生成带节点标签的预览文本

### 2. UI 组件
- Popover 组件及相关代码 (原 lines 315-333)

### 3. 可能移除的导入
- `Eye` 图标 - 如果仅用于预览功能

## 实施步骤

1. **删除 `hasVariableRef` 计算属性**
   - 移除 lines 107-110

2. **删除 `previewText` 计算属性**
   - 移除 lines 112-124

3. **删除 Popover UI 组件**
   - 找到 `<Popover v-if="hasVariableRef && enableTemplate">` 所在的 div
   - 移除整个 Popover 相关代码

4. **检查并清理 `Eye` 图标导入**
   - 如果 `Eye` 不再被使用，从导入列表中移除

5. **验证功能完整性**
   - 运行 lint 检查
   - 运行 typecheck 检查

## 验证清单
- [ ] `hasVariableRef` 已删除
- [ ] `previewText` 已删除
- [ ] Popover UI 已删除
- [ ] `Eye` 图标导入已清理（如适用）
- [ ] lint 检查通过
- [ ] typecheck 检查通过
