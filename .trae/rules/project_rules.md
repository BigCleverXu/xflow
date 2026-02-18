# 项目开发规范

## 节点系统规范

### 节点分类

| 类别     | ID      | 颜色    | 节点                                                |
| -------- | ------- | ------- | --------------------------------------------------- |
| 基础节点 | custom  | #8c8c8c | start-node, end-node                                |
| 输入节点 | input   | #52c41a | http-input, mqtt-input, inject-input                |
| 处理节点 | process | #1890ff | function-process, template-process, convert-process |
| 逻辑节点 | logic   | #fa8c16 | condition-logic, switch-logic, delay-logic          |
| 存储节点 | storage | #ff4d4f | file-storage, database-storage, context-storage     |
| 输出节点 | output  | #722ed1 | http-request, mqtt-output, debug-output             |

### 节点开发规范

- 节点类型命名：kebab-case（如 `http-input`）
- 节点必须通过 `NodeRegistry.registerNode()` 注册
- 每个节点需要对应的执行器函数注册到 `nodeExecutors` Map
- 节点样式通过 `NodeStyleConfig` 按类别配置

### 节点文档规范

每个节点文档必须包含：功能描述、参数配置、输入输出格式、应用场景、注意事项、兼容性说明。

## UI 组件规范

- 组件位于 `src/components/ui/` 目录
- 使用 `cn()` 函数合并 Tailwind CSS 类名
- 组件结构：独立目录，包含 `Component.vue` 和 `index.ts`
- Props 使用 TypeScript 接口定义

## LogicFlow 规范

- 初始化时必须指定 `container` 和引入样式
- 节点通过 `registerAllNodes(lf)` 注册
- 事件监听：`lf.on('event-name', callback)`
- 数据操作：`lf.getGraphData()`、`lf.setProperties()`、`lf.updateText()`

## 代码规范

### 文件命名

- Vue 组件：PascalCase（如 `FlowEditor.vue`）
- TypeScript 文件：camelCase（如 `useFlowExecutor.ts`）
- 节点类型：kebab-case（如 `http-input`）

### 目录结构

```
src/
├── components/    # Vue 组件（ui/ 为 shadcn-vue 组件）
├── composables/   # 组合式函数
├── nodes/         # 节点定义（base/input/process/logic/storage/output/executors）
├── stores/        # Pinia 状态
├── types/         # TypeScript 类型
├── utils/         # 工具函数
└── styles/        # 全局样式
```

### TypeScript 规范

- 接口/类型别名/枚举：PascalCase
- 常量：camelCase 或 UPPER_SNAKE_CASE

### Vue 组件规范

- 使用 `<script setup lang="ts">` 语法
- Props 通过 `defineProps()` 定义
- Emits 通过 `defineEmits<{}>()` 定义类型

## 测试规范

- 使用 Vitest 进行单元测试
- 测试文件与源文件同目录，命名为 `*.test.ts`

## 常用命令

```bash
pnpm dev    # 开发
pnpm build  # 构建
pnpm lint   # 类型检查
pnpm test   # 测试
```

## 文档资源

- [节点使用文档](../docs/nodes/README.md)
- [LogicFlow 指南](https://docs.logic-flow.cn/docs/#/zh/guide/start)
- [shadcn-vue 文档](https://www.shadcn-vue.com/)
