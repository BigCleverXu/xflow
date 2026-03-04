# 清理不再使用的节点库相关文件计划

## 背景

节点库已从侧边栏迁移至顶部工具栏，原有的侧边栏组件 `FlowNodeLibrary.vue` 及其依赖不再需要，应当删除以保持代码整洁。

## 需要删除的文件

### 1. 主组件文件
- `src/components/FlowNodeLibrary.vue` - 原侧边栏节点库组件，已被 `FlowNodeLibraryPanel.vue` 替代

### 2. Accordion UI 组件目录
以下文件仅被 `FlowNodeLibrary.vue` 使用，删除后不再需要：
- `src/components/ui/accordion/Accordion.vue`
- `src/components/ui/accordion/AccordionContent.vue`
- `src/components/ui/accordion/AccordionItem.vue`
- `src/components/ui/accordion/AccordionTrigger.vue`
- `src/components/ui/accordion/index.ts`

## 实施步骤

1. **删除 FlowNodeLibrary.vue**
   - 文件路径: `src/components/FlowNodeLibrary.vue`
   - 确认无其他文件引用此组件

2. **删除 Accordion 组件目录**
   - 删除整个 `src/components/ui/accordion/` 目录
   - 包含 5 个文件

3. **验证**
   - 运行 `pnpm run lint` 确保无类型错误
   - 启动开发服务器验证应用正常运行

## 预期结果

- 删除 6 个不再使用的文件
- 代码库更加整洁
- 不影响现有功能
