# 修改序列化/反序列化节点图标计划

## 任务目标
修改全局 lucide 图标：
- **反序列化节点 (deserialize-node)**: 从 `FileCode` 改为 `Braces`
- **序列化节点 (serialize-node)**: 从 `FileJson` 改为合适的图标（待选择）

## 需要修改的文件

### 1. src/nodes/base/BaseNodeView.ts
- **第20-21行**: 更新 import 语句
  - 将 `FileCode` 保留（或根据需要删除）
  - 将 `FileJson` 替换为新图标（如 `Brackets` 或 `Code`）
- **第56-57行**: 更新 iconMap
  - `'serialize-node'`: 改为新图标
  - `'deserialize-node'`: 改为 `Braces`

### 2. src/config/nodeConstants.ts
- **第9-10行**: 更新 import 语句
  - 将 `FileCode` 保留（或根据需要删除）
  - 将 `FileJson` 替换为新图标
- **第30-31行**: 更新 NODE_ICON_MAP
  - `'serialize-node'`: 改为新图标
  - `'deserialize-node'`: 改为 `Braces`

## 推荐方案

### 反序列化节点 (deserialize-node)
使用 `Braces` 图标 - 用户已明确指定，Braces 表示 `{ }` 大括号，与 JSON 解析/反序列化概念匹配

### 序列化节点 (serialize-node)
可选图标方案：
1. **FileJson** → 保持当前（但用户要求更换）
2. **Code** - 表示代码/序列化
3. **Brackets** - 表示括号
4. **FileJson** 已经被 deserialize 使用，需要换一个

**推荐**: 使用 `Code` 图标 - 表示代码/序列化过程，或者保留 `FileJson` 因为它是 JSON 文件的标准表示

## 执行步骤

1. 修改 `src/nodes/base/BaseNodeView.ts`:
   - 导入 `Braces`
   - 导入新的序列化图标
   - 更新 iconMap

2. 修改 `src/config/nodeConstants.ts`:
   - 导入 `Braces`
   - 导入新的序列化图标
   - 更新 NODE_ICON_MAP

3. 运行代码检查确保无错误
