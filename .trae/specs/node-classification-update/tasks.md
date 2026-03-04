<!--
 * @Author: xyj
 * @Date: 2026-03-04 15:35:41
 * @LastEditors: xyj
 * @LastEditTime: 2026-03-04 15:36:29
 * @Description: 文件说明
-->
# Tasks

- [x] Task 1: 更新分类配置文件 nodeCategories.ts
  - [x] SubTask 1.1: 修改 nodeCategories.ts，将 logic 改为 flow（流程控制），将 output 改为 http（HTTP服务）
  - [x] SubTask 1.2: 移除 custom 分类

- [x] Task 2: 更新节点类型配置 nodeTypes.ts
  - [x] SubTask 2.1: 更新 NODE_TYPE_CATEGORIES 映射，节点类型改为 `-node` 后缀，分类改为新分类ID
  - [x] SubTask 2.2: 更新 NODE_TYPE_LABELS，适配新的类型名称

- [x] Task 3: 更新节点常量配置 nodeConstants.ts
  - [x] SubTask 3.1: 更新 NODE_ICON_MAP 中的键名，使用新的节点类型

- [x] Task 4: 更新节点配置schema nodeConfigSchemas.ts
  - [x] SubTask 4.1: 更新 schema 键名，从 `-logic` 改为 `-node`

- [x] Task 5: 更新节点使用指南 nodeUsageGuides.ts
  - [x] SubTask 5.1: 更新键名，从 `-logic` 改为 `-node`

- [x] Task 6: 重命名并移动 output 文件夹为 http
  - [x] SubTask 6.1: 创建 src/nodes/http/ 目录
  - [x] SubTask 6.2: 移动并重命名 src/nodes/output/index.ts → src/nodes/http/index.ts
  - [x] SubTask 6.3: 移动并重命名 src/nodes/output/views.ts → src/nodes/http/views.ts
  - [x] SubTask 6.4: 更新 HttpRequestNodeModel 类名为 HttpNodeModel
  - [x] SubTask 6.5: 更新 HttpRequestNodeView 类名为 HttpNodeView
  - [x] SubTask 6.6: 更新注册类型从 'http-request' 改为 'http-node'
  - [x] SubTask 6.7: 更新分类从 'output' 改为 'http'
  - [x] SubTask 6.8: 删除旧的 src/nodes/output/ 目录

- [x] Task 7: 重命名并移动 logic 文件夹为 flow
  - [x] SubTask 7.1: 创建 src/nodes/flow/ 目录
  - [x] SubTask 7.2: 移动并重命名 src/nodes/logic/index.ts → src/nodes/flow/index.ts
  - [x] SubTask 7.3: 移动并重命名 src/nodes/logic/views.ts → src/nodes/flow/views.ts
  - [x] SubTask 7.4: 重命名 ConditionLogicNodeModel → ConditionNodeModel
  - [x] SubTask 7.5: 重命名 ConditionLogicNodeView → ConditionNodeView
  - [x] SubTask 7.6: 重命名 SwitchLogicNodeModel → SwitchNodeModel
  - [x] SubTask 7.7: 重命名 SwitchLogicNodeView → SwitchNodeView
  - [x] SubTask 7.8: 重命名 DelayLogicNodeModel → DelayNodeModel
  - [x] SubTask 7.9: 重命名 DelayLogicNodeView → DelayNodeView
  - [x] SubTask 7.10: 更新所有节点注册类型，从 `-logic` 改为 `-node`
  - [x] SubTask 7.11: 更新分类从 'logic' 改为 'flow'
  - [x] SubTask 7.12: 删除旧的 src/nodes/logic/ 目录

- [x] Task 8: 更新节点库注册 nodeLibrary.ts
  - [x] SubTask 8.1: 更新导入路径从 @/nodes/output 和 @/nodes/logic 改为新路径
  - [x] SubTask 8.2: 更新 NODE_LIBRARY_ITEMS 中的类型名称
  - [x] SubTask 8.3: 更新 nodeViewMap 和 nodeModelMap 中的键名

- [x] Task 9: 更新执行器文件
  - [x] SubTask 9.1: 重命名 httpRequestNode.ts → httpNode.ts
  - [x] SubTask 9.2: 更新 executeHttpRequestNode 函数名为 executeHttpNode
  - [x] SubTask 9.3: 更新 executors/nodes/index.ts 中的类型映射

- [x] Task 10: 更新其他引用文件
  - [x] SubTask 10.1: 更新 src/nodes/index.ts 中的导出
  - [x] SubTask 10.2: 更新 src/composables/useFlowExecutor.ts 中的执行器引用
  - [x] SubTask 10.3: 更新 src/composables/useUpstreamNodes.ts 中的节点类型引用
  - [x] SubTask 10.4: 更新 src/composables/useNodeConfig.ts 中的配置引用

- [x] Task 11: 验证系统完整性
  - [x] SubTask 11.1: 运行 pnpm run lint 检查代码规范
  - [x] SubTask 11.2: 运行 pnpm run build 验证构建成功
  - [x] SubTask 11.3: 运行 pnpm run test 验证测试通过
