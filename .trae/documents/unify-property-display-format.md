# 统一属性显示方式计划

## 目标
将HTTP请求节点和结束节点的属性显示方式统一为输入节点的显示方式：
- **输入节点格式**: `属性名 [属性类型]` (例如: `name [string]`)
- **当前结束节点格式**: `属性名 类型` (例如: `name string`)
- **当前HTTP请求节点格式**: `属性名 类型` (例如: `name string`)

## 修改文件

### 1. 修改结束节点 (EndNodeView)
- 文件路径: `src/nodes/base/BaseNodeViews.ts`
- 修改内容: 将第52-55行的属性显示格式从 `属性名 类型` 改为 `属性名 [类型]`

### 2. 修改HTTP请求节点 (HttpRequestNodeView)
- 文件路径: `src/nodes/output/views.ts`
- 修改内容: 将第52-55行的属性显示格式从 `属性名 类型` 改为 `属性名 [类型]`

## 验证
- 运行 `pnpm run lint` 确保代码无错误
