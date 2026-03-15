# 计划：为序列化和反序列化节点添加 Lucide 图标

## 任务概述
为工作流编辑器中的序列化(serialize-node)和反序列化(deserialize-node)节点添加对应的 Lucide 图标。

## 实现步骤

### 1. 修改 `src/config/nodeConstants.ts`
- 从 `lucide-vue-next` 导入适合的图标
  - 序列化节点：使用 `FileJson` 或 `Archive` 图标（表示将数据转换为JSON/归档）
  - 反序列化节点：使用 `FileCode` 或 `Unarchive` 图标（表示将JSON/归档转换回数据）
- 在 `NODE_ICON_MAP` 中添加两个新条目：
  - `'serialize-node'`: 选择合适的图标组件
  - `'deserialize-node'`: 选择合适的图标组件

### 2. 验证
- 运行类型检查确保没有错误
- 检查代码是否符合项目规范

## 预期结果
- 序列化节点在节点库和画布中显示对应的序列化图标
- 反序列化节点在节点库和画布中显示对应的反序列化图标
