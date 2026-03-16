# Tasks

## 阶段一：组件清单与依赖分析

- [x] Task 1: 建立组件清单
  - [x] SubTask 1.1: 扫描并记录所有业务组件（src/components/*.vue）
  - [x] SubTask 1.2: 扫描并记录所有UI基础组件（src/components/ui/）
  - [x] SubTask 1.3: 扫描并记录所有视图组件（src/views/）
  - [x] SubTask 1.4: 扫描并记录所有节点模型（src/nodes/）
  - [x] SubTask 1.5: 生成组件分类统计报告

- [x] Task 2: 分析组件依赖关系
  - [x] SubTask 2.1: 分析每个业务组件的import依赖
  - [x] SubTask 2.2: 识别组件间的引用关系
  - [x] SubTask 2.3: 统计每个组件的被引用次数
  - [x] SubTask 2.4: 生成组件依赖关系图数据

## 阶段二：重复组件识别

- [x] Task 3: 分析变量编辑器组件重复
  - [x] SubTask 3.1: 对比 InputVariableItem.vue 和 InputNodeVariableItem.vue
  - [x] SubTask 3.2: 对比 InputVariableItem.vue 和 OutputVariableItem.vue
  - [x] SubTask 3.3: 提取重复的函数和模板代码
  - [x] SubTask 3.4: 计算重复度和重复代码行数

- [x] Task 4: 分析编辑器容器组件重复
  - [x] SubTask 4.1: 对比 InputVariablesEditor.vue 和 OutputVariablesEditor.vue
  - [x] SubTask 4.2: 对比 OutputVariablesEditor.vue 和 OutputPropertiesEditor.vue
  - [x] SubTask 4.3: 对比 OutputPropertiesEditor.vue 和 OutputTypeEditor.vue
  - [x] SubTask 4.4: 提取重复的验证函数和操作模式

- [x] Task 5: 分析HTTP参数编辑器重复
  - [x] SubTask 5.1: 对比 QueryParamsEditor.vue 和 HeadersEditor.vue
  - [x] SubTask 5.2: 对比 QueryParamsEditor.vue 和 BodyParamsEditor.vue
  - [x] SubTask 5.3: 提取重复的验证函数和表格模板

- [x] Task 6: 分析条件规则编辑器重复
  - [x] SubTask 6.1: 对比 ConditionRuleEditor.vue 和 SwitchRuleEditor.vue
  - [x] SubTask 6.2: 提取重复的配置项和工具函数
  - [x] SubTask 6.3: 计算重复度和重复代码行数

## 阶段三：代码冗余识别

- [x] Task 7: 分析工具函数冗余
  - [x] SubTask 7.1: 对比 dataTypeHelpers.ts 和 typeUtils.ts
  - [x] SubTask 7.2: 识别重复的类型标签映射
  - [x] SubTask 7.3: 识别重复的类型样式映射

- [x] Task 8: 分析接口定义冗余
  - [x] SubTask 8.1: 搜索所有 ValueSource 接口定义
  - [x] SubTask 8.2: 记录每个定义的位置和内容
  - [x] SubTask 8.3: 分析接口差异和统一可能性

- [x] Task 9: 分析验证函数冗余
  - [x] SubTask 9.1: 搜索所有 isDuplicateKey 函数
  - [x] SubTask 9.2: 搜索所有 getKeyError/getParamError 函数
  - [x] SubTask 9.3: 搜索所有 findDuplicates/findAllDuplicates 函数
  - [x] SubTask 9.4: 搜索所有 findEmptyNames 函数

- [x] Task 10: 分析配置项冗余
  - [x] SubTask 10.1: 搜索所有 operatorOptions 配置
  - [x] SubTask 10.2: 对比配置内容和格式
  - [x] SubTask 10.3: 识别可统一的配置项

## 阶段四：统计分析与报告

- [x] Task 11: 计算组件复用率
  - [x] SubTask 11.1: 统计每个组件的被引用次数
  - [x] SubTask 11.2: 按组件类别计算复用率
  - [x] SubTask 11.3: 识别高复用和低复用组件

- [x] Task 12: 计算代码冗余率
  - [x] SubTask 12.1: 统计各类别总代码行数
  - [x] SubTask 12.2: 统计各类别冗余代码行数
  - [x] SubTask 12.3: 计算总体冗余率

- [x] Task 13: 评估影响
  - [x] SubTask 13.1: 评估对可维护性的影响
  - [x] SubTask 13.2: 评估对性能的影响
  - [x] SubTask 13.3: 评估对开发效率的影响

- [x] Task 14: 生成分析报告
  - [x] SubTask 14.1: 整理组件清单报告
  - [x] SubTask 14.2: 整理重复组件报告
  - [x] SubTask 14.3: 整理代码冗余报告
  - [x] SubTask 14.4: 整理重构建议报告

# Task Dependencies
- Task 2 依赖 Task 1
- Task 3-6 可并行执行
- Task 7-10 可并行执行
- Task 11 依赖 Task 2
- Task 12 依赖 Task 3-10
- Task 13 依赖 Task 11, Task 12
- Task 14 依赖 Task 11-13
