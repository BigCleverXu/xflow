# Tasks

- [x] Task 1: 创建统一节点样式配置系统
  - [x] SubTask 1.1: 在 `BaseNodeModel.ts` 中创建 `NodeStyleConfig` 常量对象
  - [x] SubTask 1.2: 定义各分类（input、output、process、logic、storage）的默认样式
  - [x] SubTask 1.3: 添加 `getNodeStyleByCategory` 工具函数

- [x] Task 2: 重构 BaseNodeModel 基类
  - [x] SubTask 2.1: 移除 `BaseDiamondNodeModel` 类定义
  - [x] SubTask 2.2: 更新 `getCustomNodeStyle()` 方法支持分类参数
  - [x] SubTask 2.3: 更新 `getNodeStyle()` 方法合并分类样式

- [x] Task 3: 重构 logic 节点模块
  - [x] SubTask 3.1: 将 `condition-logic` 节点的 `view` 从 `DiamondNode` 改为 `RectNode`
  - [x] SubTask 3.2: 将 `condition-logic` 节点的 `model` 从 `BaseDiamondNodeModel` 改为 `BaseNodeModel`
  - [x] SubTask 3.3: 简化所有 logic 节点的 `getCustomNodeStyle()` 方法

- [x] Task 4: 重构其他节点模块样式
  - [x] SubTask 4.1: 简化 input 节点的样式定义
  - [x] SubTask 4.2: 简化 output 节点的样式定义
  - [x] SubTask 4.3: 简化 process 节点的样式定义
  - [x] SubTask 4.4: 简化 storage 节点的样式定义

- [x] Task 5: 清理冗余代码
  - [x] SubTask 5.1: 移除 `DiamondNode` 的未使用导入
  - [x] SubTask 5.2: 移除 `BaseDiamondNodeModel` 的导出
  - [x] SubTask 5.3: 更新 `index.ts` 导出语句

- [x] Task 6: 验证重构结果
  - [x] SubTask 6.1: 运行 TypeScript 类型检查
  - [x] SubTask 6.2: 运行单元测试
  - [x] SubTask 6.3: 运行 lint 检查

# Task Dependencies
- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 2]
- [Task 4] depends on [Task 2]
- [Task 5] depends on [Task 3, Task 4]
- [Task 6] depends on [Task 5]
