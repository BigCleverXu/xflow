# 节点系统开发文档

## 1. 概述

节点系统是本项目的核心组成部分，用于构建可视化工作流。本文档旨在为开发者提供节点系统的详细开发指南，包括节点创建、注册、配置和最佳实践。

## 2. 节点系统架构

### 2.1 目录结构

```
src/nodes/
├── base/           # 基础节点模型
├── executors/      # 节点执行器
├── input/          # 输入节点
├── logic/          # 逻辑节点
├── output/         # 输出节点
├── process/        # 处理节点
├── storage/        # 存储节点
├── test/           # 测试文件
├── index.ts        # 节点系统入口
├── registry.ts     # 节点注册中心
└── types.ts        # 类型定义
```

### 2.2 核心组件

- **NodeRegistry**: 节点注册中心，管理所有节点的注册和分类
- **BaseNodeModel**: 基础节点模型，提供通用节点功能
- **BaseDiamondNodeModel**: 菱形节点模型，用于逻辑节点
- **节点类型定义**: 定义节点配置和分类的接口

## 3. 节点创建指南

### 3.1 基本步骤

1. **选择节点类别**：根据节点功能选择合适的类别（input/process/logic/storage/output）
2. **创建节点模型**：继承 `BaseNodeModel` 或 `BaseDiamondNodeModel`
3. **注册节点**：使用 `nodeRegistry.registerNode()` 注册节点
4. **配置节点属性**：定义节点的默认属性、样式和数据类型

### 3.2 示例：创建一个新的输入节点

```typescript
import { RectNode } from '@logicflow/core';
import { BaseNodeModel } from '../base/BaseNodeModel';
import { nodeRegistry } from '../registry';
import { DataType } from '@/types/model/node';

nodeRegistry.registerNode({
  type: 'custom-input',
  view: RectNode,
  model: class CustomInputNodeModel extends BaseNodeModel {
    protected getDefaultText(): string {
      return '自定义输入';
    }

    protected getDefaultProperties(): Record<string, any> {
      return {
        source: 'custom',
        config: {}
      };
    }

    protected getDefaultOutputDataType(): DataType {
      return DataType.OBJECT;
    }

    protected getCustomNodeStyle(): Record<string, any> {
      return {
        fill: '#f6ffed',
        stroke: '#52c41a'
      };
    }
  },
  category: 'input',
  description: '自定义输入节点',
  outputDataType: DataType.OBJECT
});
```

### 3.3 节点配置选项

| 选项 | 类型 | 描述 | 必填 |
|------|------|------|------|
| type | string | 节点类型唯一标识 | 是 |
| view | any | 节点视图组件 | 是 |
| model | BaseNodeModel | 节点模型类 | 是 |
| category | string | 节点类别 | 是 |
| description | string | 节点描述 | 否 |
| outputDataType | DataType | 输出数据类型 | 否 |

## 4. 基础节点模型

### 4.1 BaseNodeModel

`BaseNodeModel` 是所有矩形节点的基类，提供以下方法和属性：

#### 核心方法

- **initNodeData(data)**: 初始化节点数据
- **getDefaultAnchor()**: 获取默认锚点配置
- **getDefaultText()**: 获取默认节点文本
- **getDefaultWidth()**: 获取默认节点宽度
- **getDefaultHeight()**: 获取默认节点高度
- **getDefaultRadius()**: 获取默认节点圆角半径
- **getDefaultProperties()**: 获取默认节点属性
- **getDefaultOutputDataType()**: 获取默认输出数据类型
- **getCustomNodeStyle()**: 获取自定义节点样式
- **getNodeStyle()**: 获取节点样式
- **getTextStyle()**: 获取文本样式

#### 示例：重写默认方法

```typescript
protected getDefaultProperties(): Record<string, any> {
  return {
    // 自定义默认属性
    timeout: 5000,
    retries: 3
  };
}

protected getCustomNodeStyle(): Record<string, any> {
  return {
    fill: '#fff7e6',
    stroke: '#fa8c16'
  };
}
```

### 4.2 BaseDiamondNodeModel

`BaseDiamondNodeModel` 是菱形节点的基类，适用于逻辑节点，继承自 `BaseModel`，提供类似的方法。

## 5. 节点分类

### 5.1 内置分类

| 分类 | ID | 名称 | 颜色 | 用途 |
|------|----|------|------|------|
| custom | custom | 基础节点 | #8c8c8c | 通用基础节点 |
| input | input | 输入节点 | #52c41a | 数据输入和触发 |
| process | process | 处理节点 | #1890ff | 数据处理和转换 |
| logic | logic | 逻辑节点 | #fa8c16 | 条件判断和逻辑控制 |
| storage | storage | 存储节点 | #ff4d4f | 数据存储和检索 |
| output | output | 输出节点 | #722ed1 | 数据输出和发送 |

### 5.2 分类管理

分类在 `NodeRegistry` 的 `initializeCategories()` 方法中定义，可以根据需要添加新的分类。

## 6. 数据类型

### 6.1 内置数据类型

```typescript
enum DataType {
  ANY = 'any',
  STRING = 'string',
  NUMBER = 'number',
  BOOLEAN = 'boolean',
  OBJECT = 'object',
  ARRAY = 'array',
  NULL = 'null'
}
```

### 6.2 数据类型使用

节点可以通过 `outputDataType` 字段指定输出数据类型，用于数据流的类型检查和可视化。

## 7. 端口管理

### 7.1 动态端口配置

节点可以通过 `_ports` 属性定义动态端口：

```typescript
// 在节点模型中设置动态端口
this._ports = [
  {
    id: 'input1',
    type: 'input',
    name: '输入1',
    dataType: DataType.STRING
  },
  {
    id: 'output1',
    type: 'output',
    name: '输出1',
    dataType: DataType.OBJECT
  }
];
```

### 7.2 端口位置计算

默认情况下，端口会根据类型自动计算位置：
- 输入端口：左侧垂直分布
- 输出端口：右侧垂直分布

## 8. 节点执行

### 8.1 执行器

节点执行逻辑通过执行器实现，位于 `src/nodes/executors/` 目录。

### 8.2 执行流程

1. 流程引擎调用节点的执行器
2. 执行器处理输入数据
3. 执行器返回输出数据
4. 流程引擎将输出数据传递给下一个节点

## 9. 最佳实践

### 9.1 节点开发建议

1. **遵循单一职责原则**：每个节点只负责一个特定功能
2. **提供合理的默认值**：在 `getDefaultProperties()` 中设置合理的默认属性
3. **明确数据类型**：指定节点的输入输出数据类型
4. **优化节点样式**：根据节点功能设计合适的视觉样式
5. **添加详细描述**：为节点添加清晰的描述，便于用户理解

### 9.2 性能优化

1. **避免复杂计算**：节点执行逻辑应简洁高效
2. **使用适当的视图**：根据节点复杂度选择合适的视图组件
3. **合理使用端口**：只添加必要的端口，避免过多端口影响性能

### 9.3 代码规范

1. **遵循项目编码规范**：使用 TypeScript，添加类型注解
2. **保持代码简洁**：避免冗余代码和复杂逻辑
3. **添加注释**：为复杂逻辑添加注释，提高代码可读性

## 10. 示例流程

### 10.1 基本数据处理流程

```
[定时器] → [函数处理] → [HTTP输出]
```

**节点配置**：
- **定时器节点**：
  - interval: 5000
  - payload: `{"message": "Hello World"}`

- **函数处理节点**：
  - function: `return { ...msg.payload, timestamp: Date.now() }`

- **HTTP输出节点**：
  - method: POST
  - url: http://localhost:3000/api/data

### 10.2 条件分支流程

```
[HTTP输入] → [条件判断] → [成功处理] → [输出]
                    ↓
              [失败处理] → [输出]
```

**节点配置**：
- **HTTP输入节点**：
  - method: GET
  - path: /api/data

- **条件判断节点**：
  - condition: `msg.payload.success === true`

## 11. 测试

### 11.1 测试文件结构

测试文件位于 `src/nodes/test/` 目录，按照节点类别组织：

- BaseNodeModel.test.ts
- InputNodes.test.ts
- ProcessNodes.test.ts
- LogicNodes.test.ts
- OutputNodes.test.ts
- StorageNodes.test.ts
- PortManagement.test.ts

### 11.2 测试建议

1. **测试节点初始化**：确保节点能正确初始化和配置
2. **测试属性默认值**：验证默认属性设置是否正确
3. **测试执行逻辑**：测试节点的执行功能
4. **测试端口配置**：验证端口配置和位置计算

## 12. 故障排除

### 12.1 常见问题

1. **节点不显示**：检查节点是否正确注册，类别是否存在
2. **端口位置错误**：检查端口配置和位置计算逻辑
3. **执行失败**：检查执行器逻辑和输入数据格式
4. **样式异常**：检查节点样式配置和视图组件

### 12.2 调试技巧

1. **使用控制台日志**：在节点执行逻辑中添加日志
2. **检查数据流**：使用流程执行日志查看数据传递
3. **验证节点配置**：检查节点属性和配置是否正确

## 13. 扩展和定制

### 13.1 添加新分类

在 `NodeRegistry` 的 `initializeCategories()` 方法中添加新分类：

```typescript
this.categories.set('ai', {
  id: 'ai',
  name: 'AI节点',
  color: '#13c2c2',
  nodes: [],
  order: 6
});
```

### 13.2 自定义视图组件

可以创建自定义视图组件替代默认的 `RectNode`：

```typescript
import { RectNode } from '@logicflow/core';

class CustomView extends RectNode {
  // 自定义视图逻辑
}

nodeRegistry.registerNode({
  type: 'custom-node',
  view: CustomView,
  // 其他配置
});
```

## 14. 总结

节点系统是一个灵活、可扩展的组件，支持创建各种类型的节点来构建复杂的工作流。通过本文档的指南，开发者可以快速上手节点开发，遵循最佳实践创建高质量的节点。

## 15. 参考资料

- [LogicFlow 文档](https://docs.logic-flow.cn/docs/#/zh/guide/start)
- [Vue 3 文档](https://v3.vuejs.org/)
- [TypeScript 文档](https://www.typescriptlang.org/docs/)
