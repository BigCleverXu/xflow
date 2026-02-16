# 节点系统开发者指南

## 1. 快速开始

### 1.1 环境准备

- Node.js 16+
- pnpm 7+
- Vue 3 + TypeScript
- LogicFlow 2.0+

### 1.2 项目结构

```
src/nodes/
├── base/           # 基础节点模型
├── executors/      # 节点执行器
├── input/          # 输入节点
├── logic/          # 逻辑节点
├── output/         # 输出节点
├── process/        # 处理节点
├── storage/        # 存储节点
├── examples/       # 示例配置
├── test/           # 测试文件
├── index.ts        # 节点系统入口
├── registry.ts     # 节点注册中心
└── types.ts        # 类型定义
```

## 2. 创建新节点

### 2.1 步骤详解

1. **选择节点类别**
   - 根据节点功能选择合适的目录：
     - `input/` - 数据输入和触发节点
     - `process/` - 数据处理和转换节点
     - `logic/` - 条件判断和逻辑控制节点
     - `storage/` - 数据存储和检索节点
     - `output/` - 数据输出和发送节点

2. **创建节点文件**
   - 在对应目录中创建或修改 `index.ts` 文件
   - 每个文件可以包含多个同类别节点

3. **定义节点模型**
   - 继承 `BaseNodeModel` 或 `BaseDiamondNodeModel`
   - 重写必要的方法以定制节点行为

4. **注册节点**
   - 使用 `nodeRegistry.registerNode()` 方法注册节点
   - 提供完整的节点配置

### 2.2 详细示例

#### 创建一个天气 API 输入节点

```typescript
// src/nodes/input/index.ts

import { RectNode } from '@logicflow/core';
import { BaseNodeModel } from '../base/BaseNodeModel';
import { nodeRegistry } from '../registry';
import { DataType } from '@/types/model/node';

nodeRegistry.registerNode({
  type: 'weather-input',
  view: RectNode,
  model: class WeatherInputNodeModel extends BaseNodeModel {
    protected getDefaultText(): string {
      return '天气API';
    }

    protected getDefaultProperties(): Record<string, any> {
      return {
        apiKey: '',
        city: 'Beijing',
        units: 'metric',
        interval: 3600000 // 1小时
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
  description: '获取天气数据的输入节点',
  outputDataType: DataType.OBJECT
});
```

## 3. 节点配置详解

### 3.1 核心配置项

| 配置项 | 类型 | 描述 | 示例 |
|--------|------|------|------|
| type | string | 节点唯一标识符 | `weather-input` |
| view | any | 节点视图组件 | `RectNode` |
| model | class | 节点模型类 | `class WeatherInputNodeModel extends BaseNodeModel` |
| category | string | 节点分类 | `input` |
| description | string | 节点描述 | `获取天气数据的输入节点` |
| outputDataType | DataType | 输出数据类型 | `DataType.OBJECT` |

### 3.2 节点模型方法

#### 必须重写的方法

- **getDefaultText()**: 返回节点默认显示文本
- **getDefaultProperties()**: 返回节点默认属性

#### 可选重写的方法

- **getDefaultWidth()**: 返回节点默认宽度
- **getDefaultHeight()**: 返回节点默认高度
- **getDefaultRadius()**: 返回节点默认圆角半径
- **getDefaultOutputDataType()**: 返回默认输出数据类型
- **getCustomNodeStyle()**: 返回自定义节点样式

## 4. 节点执行器

### 4.1 执行器结构

```typescript
// src/nodes/executors/weatherExecutor.ts

export const weatherExecutor = async (node: any, inputData: any) => {
  const { apiKey, city, units } = node.properties;
  
  // 执行逻辑
  try {
    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=${units}`
    );
    
    const data = await response.json();
    
    // 返回输出数据
    return {
      success: true,
      payload: data
    };
  } catch (error) {
    return {
      success: false,
      error: error.message
    };
  }
};
```

### 4.2 执行器注册

在节点模型中关联执行器：

```typescript
model: class WeatherInputNodeModel extends BaseNodeModel {
  // ...
  
  getExecutor() {
    return weatherExecutor;
  }
  
  // ...
}
```

## 5. 测试节点

### 5.1 编写测试用例

```typescript
// src/nodes/test/InputNodes.test.ts

import { describe, it, expect } from 'vitest';
import { BaseNodeModel } from '../base/BaseNodeModel';

class TestInputNodeModel extends BaseNodeModel {
  protected getDefaultText(): string {
    return '测试输入';
  }
  
  protected getDefaultProperties(): Record<string, any> {
    return {
      testProperty: 'testValue'
    };
  }
}

describe('InputNodes', () => {
  it('should initialize with default properties', () => {
    const node = new TestInputNodeModel();
    expect(node.text).toBe('测试输入');
    expect(node.properties.testProperty).toBe('testValue');
  });
  
  it('should initialize with custom data', () => {
    const node = new TestInputNodeModel({
      id: 'test-1',
      text: '自定义输入',
      properties: {
        testProperty: 'customValue'
      }
    });
    expect(node.id).toBe('test-1');
    expect(node.text).toBe('自定义输入');
    expect(node.properties.testProperty).toBe('customValue');
  });
});
```

### 5.2 运行测试

```bash
pnpm test
```

## 6. 最佳实践

### 6.1 代码组织

1. **模块化设计**
   - 将节点逻辑与执行器逻辑分离
   - 使用单独的文件管理不同类型的节点

2. **命名规范**
   - 节点类型：使用短横线分隔，小写字母
   - 节点模型类：使用大驼峰命名法，后缀 `NodeModel`
   - 执行器：使用小驼峰命名法，后缀 `Executor`

3. **类型安全**
   - 为所有属性添加类型注解
   - 使用枚举定义常量
   - 避免使用 `any` 类型

### 6.2 性能优化

1. **执行逻辑优化**
   - 避免同步阻塞操作
   - 使用异步执行器处理耗时任务
   - 设置合理的超时时间

2. **渲染优化**
   - 简化节点视图组件
   - 避免不必要的重绘
   - 使用适当的节点大小

3. **内存管理**
   - 避免内存泄漏
   - 清理不再使用的资源
   - 合理使用缓存

### 6.3 用户体验

1. **节点设计**
   - 提供清晰的节点名称和描述
   - 使用直观的节点图标和颜色
   - 分组相关节点到合适的分类

2. **配置界面**
   - 提供合理的默认值
   - 添加配置验证
   - 提供清晰的错误提示

3. **文档**
   - 为每个节点添加详细文档
   - 提供使用示例
   - 说明输入输出格式

## 7. 常见问题与解决方案

### 7.1 节点不显示

**原因**：
- 节点未正确注册
- 注册的类别不存在
- 视图组件错误

**解决方案**：
- 检查 `nodeRegistry.registerNode()` 调用
- 确认节点类别在 `initializeCategories()` 中定义
- 验证视图组件是否正确导入

### 7.2 执行失败

**原因**：
- 执行器逻辑错误
- 输入数据格式不正确
- 外部服务不可用

**解决方案**：
- 检查执行器代码
- 添加输入数据验证
- 实现错误处理和重试机制

### 7.3 端口连接问题

**原因**：
- 端口配置错误
- 数据类型不匹配
- 连接逻辑问题

**解决方案**：
- 检查端口配置
- 确保数据类型兼容
- 验证连接逻辑

## 8. 高级功能

### 8.1 动态端口

```typescript
class DynamicPortNodeModel extends BaseNodeModel {
  constructor(data?: any) {
    super(data);
    // 动态生成端口
    this._ports = [
      {
        id: 'input-1',
        type: 'input',
        name: '输入1',
        dataType: DataType.STRING
      },
      {
        id: 'input-2',
        type: 'input',
        name: '输入2',
        dataType: DataType.NUMBER
      },
      {
        id: 'output',
        type: 'output',
        name: '输出',
        dataType: DataType.OBJECT
      }
    ];
  }
  
  // ...
}
```

### 8.2 自定义视图

```typescript
import { RectNode } from '@logicflow/core';

class CustomView extends RectNode {
  getShape() {
    const { x, y, width, height } = this.props.model;
    return {
      type: 'rect',
      attr: {
        x: x - width / 2,
        y: y - height / 2,
        width,
        height,
        rx: 8,
        ry: 8,
        fill: '#f0f5ff',
        stroke: '#1890ff',
        strokeWidth: 2
      }
    };
  }
  
  getText() {
    const { x, y, text } = this.props.model;
    return {
      type: 'text',
      attr: {
        x,
        y,
        text,
        fontSize: 14,
        fill: '#262626',
        textAlign: 'center',
        textBaseline: 'middle'
      }
    };
  }
}
```

### 8.3 节点事件

```typescript
class EventNodeModel extends BaseNodeModel {
  // ...
  
  onNodeAdd() {
    console.log('节点添加:', this.id);
  }
  
  onNodeUpdate() {
    console.log('节点更新:', this.id);
  }
  
  onNodeRemove() {
    console.log('节点删除:', this.id);
  }
  
  // ...
}
```

## 9. 版本控制

### 9.1 节点版本管理

- 使用语义化版本控制
- 记录节点变更历史
- 提供向后兼容支持

### 9.2 发布流程

1. **测试**：运行所有测试用例
2. **构建**：构建项目确保无错误
3. **文档**：更新节点文档
4. **发布**：提交代码并发布版本

## 10. 总结

本指南提供了节点系统开发的完整流程和最佳实践。通过遵循这些指南，开发者可以创建高质量、可维护的节点，为工作流系统添加丰富的功能。

**开始开发**：
1. 选择节点类别
2. 创建节点模型
3. 实现执行逻辑
4. 测试节点功能
5. 注册并使用节点

**记住**：
- 保持代码简洁清晰
- 提供详细的文档
- 遵循最佳实践
- 测试你的节点

祝你开发愉快！
