# 侧边节点库组件化封装计划

## 目标
将 FlowEditor.vue 中的侧边节点库（第 131-169 行）封装为独立的 `FlowNodeLibrary.vue` 组件。

## 需要封装的内容

### 1. HTML 结构
- 容器：`w-64 bg-white border-r border-gray-200 flex flex-col flex-shrink-0`
- 标题栏：`p-4 font-semibold text-sm text-gray-800 border-b border-gray-200 bg-gray-50` - "节点库"
- 搜索框：`p-3 border-b border-gray-200` + Input 组件 + Search 图标
- 节点列表：Accordion 组件（多选、可折叠）
- 空状态：搜索无结果时显示

### 2. Props 接口设计
```typescript
interface Props {
  categories: NodeCategory[]    // 节点分类数据
  searchKeyword: string         // 搜索关键词（双向绑定）
  nodeColors?: Record<string, string>  // 分类颜色映射（可选）
}
```

### 3. 事件设计
- `@dragstart` - 节点开始拖拽，参数：nodeType: string
- `@update:searchKeyword` - 搜索关键词更新

### 4. 依赖项
- 使用 `useNodeLibrary` composable 获取节点数据
- 使用 UI 组件：Accordion, Input, Search 图标
- 需要传入 `handleDragStart` 事件处理函数

## 实现步骤

### Step 1: 创建 FlowNodeLibrary.vue 组件
- 定义 Props 和 Emits
- 实现搜索输入框（支持 v-model）
- 实现 Accordion 节点分类列表
- 实现空状态显示
- 实现拖拽事件传递

### Step 2: 修改 FlowEditor.vue
- 导入 FlowNodeLibrary 组件
- 移除原有的节点库 HTML 结构
- 使用 FlowNodeLibrary 组件替换
- 传递必要的 props 和事件

### Step 3: 代码验证
- 运行 lint 检查
- 确认功能与封装前一致
