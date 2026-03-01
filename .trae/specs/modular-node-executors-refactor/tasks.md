# Tasks - 节点执行器模块化重构

## 阶段一：类型定义和基础架构

- [ ] Task 1.1: 创建执行器类型定义文件 `src/types/executor.ts`
  - 定义 `NodeExecutionContext` 接口
  - 定义 `NodeExecutionResult` 接口
  - 定义 `NodeExecutor` 类型
  - 定义 `NodeRegistryItem` 接口
  - 定义 `NodeRegistry` 接口
  - 定义 `LogLevel` 类型

- [ ] Task 1.2: 创建节点注册机 `src/nodes/executors/registry.ts`
  - 实现 `NodeRegistry` 类
  - 提供 `register` 方法注册节点执行器
  - 提供 `getExecutor` 方法获取执行器
  - 提供 `getAllTypes` 方法获取所有已注册类型

- [ ] Task 1.3: 创建工具函数模块
  - [ ] Task 1.3.1: 创建 `src/nodes/executors/utils/comparison.ts` - 值比较函数
  - [ ] Task 1.3.2: 创建 `src/nodes/executors/utils/evaluation.ts` - 条件评估函数
  - [ ] Task 1.3.3: 创建 `src/nodes/executors/utils/helpers.ts` - 辅助函数（getNestedValue, convertToType, getNodeText, createResult等）
  - [ ] Task 1.3.4: 创建 `src/nodes/executors/utils/index.ts` - 导出所有工具函数

## 阶段二：节点执行器拆分

- [ ] Task 2.1: 创建开始节点执行器 `src/nodes/executors/nodes/startNode.ts`
  - 迁移 `executeStartNode` 函数
  - 保持原有逻辑不变

- [ ] Task 2.2: 创建结束节点执行器 `src/nodes/executors/nodes/endNode.ts`
  - 迁移 `executeEndNode` 函数
  - 保持原有逻辑不变

- [ ] Task 2.3: 创建HTTP请求节点执行器 `src/nodes/executors/nodes/httpRequestNode.ts`
  - 迁移 `executeHttpRequestNode` 函数
  - 保持原有逻辑不变

- [ ] Task 2.4: 创建条件判断节点执行器 `src/nodes/executors/nodes/conditionNode.ts`
  - 迁移 `executeConditionNode` 函数
  - 保持原有逻辑不变

- [ ] Task 2.5: 创建开关节点执行器 `src/nodes/executors/nodes/switchNode.ts`
  - 迁移 `executeSwitchNode` 函数
  - 保持原有逻辑不变

- [ ] Task 2.6: 创建延迟节点执行器 `src/nodes/executors/nodes/delayNode.ts`
  - 迁移 `executeDelayNode` 函数
  - 保持原有逻辑不变

- [ ] Task 2.7: 创建节点执行器导出文件 `src/nodes/executors/nodes/index.ts`
  - 导出所有节点执行器

## 阶段三：主入口和集成

- [ ] Task 3.1: 重构主入口文件 `src/nodes/executors/index.ts`
  - 导入并注册所有节点执行器
  - 导出 `executeNode` 函数
  - 导出所有公共类型和接口
  - 保持向后兼容

- [ ] Task 3.2: 更新类型定义索引
  - 在 `src/types/model/index.d.ts` 中添加导出（如需要）

## 阶段四：测试和验证

- [ ] Task 4.1: 运行单元测试验证功能
  - 确保所有现有测试通过
  - 验证节点执行结果与重构前一致

- [ ] Task 4.2: 手动测试各节点类型
  - 开始节点
  - 结束节点
  - HTTP请求节点
  - 条件判断节点
  - 开关节点
  - 延迟节点

# Task Dependencies

- Task 1.2 依赖 Task 1.1
- Task 1.3 依赖 Task 1.1
- Task 2.1-2.6 依赖 Task 1.1, Task 1.2, Task 1.3
- Task 2.7 依赖 Task 2.1-2.6
- Task 3.1 依赖 Task 2.7
- Task 3.2 依赖 Task 1.1
- Task 4.1 依赖 Task 3.1
- Task 4.2 依赖 Task 4.1
