# 删除工作流相关代码片段计划

## 任务概述
从 `completions.ts` 文件中删除所有与工作流相关的代码片段，保留通用的 JavaScript、JSON、SQL 和 Mustache 代码片段。

## 需要删除的内容

### 1. JavaScript 片段中的工作流相关代码

#### 1.1 Node-RED 节点方法 (第66-128行)
- `node.log` - Node-RED 节点日志输出
- `node.warn` - Node-RED 警告日志
- `node.error` - Node-RED 错误日志
- `node.send` - 发送消息到下一个节点
- `node.done` - 标记节点处理完成
- `node.status` - 设置节点状态显示
- `node.context` - 访问上下文数据

#### 1.2 流程上下文变量 (第130-164行)
- `flow.get` - 获取流程上下文变量
- `flow.set` - 设置流程上下文变量
- `global.get` - 获取全局上下文变量
- `global.set` - 设置全局上下文变量

#### 1.3 消息相关属性 (第165-191行)
- `msg.payload` - 消息负载
- `msg.topic` - 消息主题
- `msg._msgid` - 消息唯一标识符

### 2. JSON 片段中的工作流相关代码

#### 2.1 消息模板 (第392-404行)
- `msg template` - Node-RED 消息模板

### 3. Mustache 片段中的工作流相关代码

#### 3.1 消息相关 (第710-726行)
- `{{msg.payload}}` - Node-RED 消息负载
- `{{msg.topic}}` - Node-RED 消息主题

### 4. 配置中的工作流相关内容

#### 4.1 JavaScript 配置 (第788-794行)
- `contextKeywords` 数组中的 `['msg', 'node', 'flow', 'global', 'context']` 改为空数组 `[]`
- `bestPractices` 数组中的工作流相关最佳实践删除：
  - "使用 node.send() 发送消息"
  - "使用 node.error() 处理错误"
  - 保留通用最佳实践：
    - "避免阻塞操作"
    - "使用异步函数处理耗时操作"

## 实施步骤

1. **删除 JavaScript 工作流片段**
   - 从 `javascriptSnippets` 数组中删除第66-191行的所有工作流相关片段
   - 保留通用的 JavaScript 片段（async function、arrow function、try-catch、Promise、setTimeout、setInterval、fetch、console.log、JSON、Array、Object 等）

2. **删除 JSON 工作流片段**
   - 从 `jsonSnippets` 数组中删除 `msg template` 片段
   - 保留其他通用 JSON 片段

3. **删除 Mustache 工作流片段**
   - 从 `mustacheSnippets` 数组中删除 `{{msg.payload}}` 和 `{{msg.topic}}` 片段
   - 保留其他通用 Mustache 片段

4. **更新配置**
   - 清空 JavaScript 配置中的 `contextKeywords` 数组
   - 更新 `bestPractices` 数组，只保留通用最佳实践

5. **验证修改**
   - 运行 `pnpm run typecheck` 确保类型正确
   - 运行 `pnpm run lint` 确保代码规范

## 预期结果

修改后，文件将只包含：
- 通用的 JavaScript 代码片段（异步函数、箭头函数、Promise、数组方法等）
- 通用的 JSON 代码片段（对象、数组、键值对、HTTP头、API响应等）
- 通用的 SQL 代码片段（SELECT、INSERT、UPDATE、DELETE、JOIN等）
- 通用的 Mustache 代码片段（变量插值、区块、循环、条件判断等）

所有与 Node-RED 工作流相关的特定片段都将被移除。
