# 节点使用文档

本目录包含系统中所有节点的详细使用文档，按类别组织，便于查阅。

## 文档目录

| 文档 | 类别 | 节点数量 | 说明 |
|------|------|----------|------|
| [base-nodes.md](./base-nodes.md) | 基础节点 | 2 | 开始节点、结束节点 |
| [input-nodes.md](./input-nodes.md) | 输入节点 | 3 | HTTP输入、MQTT订阅、定时器 |
| [process-nodes.md](./process-nodes.md) | 处理节点 | 3 | 函数处理、模板处理、转换处理 |
| [logic-nodes.md](./logic-nodes.md) | 逻辑节点 | 3 | 条件判断、开关、延迟 |
| [storage-nodes.md](./storage-nodes.md) | 存储节点 | 3 | 文件操作、数据库、上下文存储 |
| [output-nodes.md](./output-nodes.md) | 输出节点 | 3 | HTTP请求、MQTT发布、调试输出 |

## 节点分类概览

系统共包含 **17个节点**，分为 **6个类别**：

### 1. 基础节点 (custom)
颜色标识：灰色 `#8c8c8c`

| 节点类型 | 节点名称 | 功能描述 |
|----------|----------|----------|
| start-node | 开始节点 | 流程起点，定义输入变量 |
| end-node | 结束节点 | 流程终点，定义输出格式 |

### 2. 输入节点 (input)
颜色标识：绿色 `#52c41a`

| 节点类型 | 节点名称 | 功能描述 |
|----------|----------|----------|
| http-input | HTTP输入 | 接收HTTP请求 |
| mqtt-input | MQTT订阅 | 订阅MQTT消息 |
| inject-input | 定时器 | 定时触发流程 |

### 3. 处理节点 (process)
颜色标识：蓝色 `#1890ff`

| 节点类型 | 节点名称 | 功能描述 |
|----------|----------|----------|
| function-process | 函数处理 | 自定义JavaScript处理 |
| template-process | 模板处理 | 模板语法生成输出 |
| convert-process | 转换处理 | 数据类型转换 |

### 4. 逻辑节点 (logic)
颜色标识：橙色 `#fa8c16`

| 节点类型 | 节点名称 | 功能描述 |
|----------|----------|----------|
| condition-logic | 条件判断 | 条件分支选择 |
| switch-logic | 开关 | 多路分支选择 |
| delay-logic | 延迟 | 流程延迟控制 |

### 5. 存储节点 (storage)
颜色标识：红色 `#ff4d4f`

| 节点类型 | 节点名称 | 功能描述 |
|----------|----------|----------|
| file-storage | 文件操作 | 文件读写操作 |
| database-storage | 数据库 | 数据库查询操作 |
| context-storage | 上下文存储 | 流程上下文数据存储 |

### 6. 输出节点 (output)
颜色标识：紫色 `#722ed1`

| 节点类型 | 节点名称 | 功能描述 |
|----------|----------|----------|
| http-request | HTTP请求 | 发送HTTP请求 |
| mqtt-output | MQTT发布 | 发布MQTT消息 |
| debug-output | 调试输出 | 调试数据输出 |

## 数据类型定义

系统支持以下数据类型：

| 类型 | 枚举值 | 说明 |
|------|--------|------|
| any | DataType.ANY | 任意类型 |
| string | DataType.STRING | 字符串类型 |
| number | DataType.NUMBER | 数值类型 |
| boolean | DataType.BOOLEAN | 布尔类型 |
| object | DataType.OBJECT | 对象类型 |
| array | DataType.ARRAY | 数组类型 |
| null | DataType.NULL | 空值 |
| undefined | DataType.UNDEFINED | 未定义 |
| file | DataType.FILE | 文件类型 |

## 文档结构说明

每个节点的文档包含以下标准化内容：

1. **节点基本功能描述** - 简明扼要描述节点用途
2. **核心参数配置说明** - 参数名称、类型、取值范围、默认值
3. **输入/输出数据格式规范** - 明确数据类型和结构
4. **典型应用场景示例** - 实际使用案例
5. **使用注意事项及限制条件** - 潜在问题和限制
6. **与其他节点的兼容性说明** - 节点间的连接规则

## 快速开始

### 创建第一个流程

1. 添加 **开始节点** 定义输入变量
2. 添加 **处理节点** 处理数据
3. 添加 **输出节点** 输出结果
4. 连接节点形成流程
5. 点击执行按钮运行流程

### 常见流程模式

```
开始节点 → 处理节点 → 输出节点 → 结束节点
    ↓
输入节点 → 逻辑节点 → 处理节点 → 输出节点
```

## 相关资源

- [LogicFlow 官方文档](https://site.logic-flow.cn/)
- [项目源码](../../src/nodes/)
- [节点注册表](../../src/nodes/registry.ts)
- [执行器实现](../../src/nodes/executors/index.ts)
