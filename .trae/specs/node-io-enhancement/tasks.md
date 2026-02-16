<!--
 * @Author: xyj
 * @Date: 2026-02-15 19:19:52
 * @LastEditors: xyj
 * @LastEditTime: 2026-02-16 09:30:05
 * @Description: 文件说明
-->

# Tasks

- [x] Task 1: 扩展类型定义系统
  - [x] SubTask 1.1: 扩展 `OutputDataConfig` 接口，添加 `properties` 字段支持对象属性定义
  - [x] SubTask 1.2: 扩展 `InputDataConfig` 接口，添加 `sourceFieldPath` 支持字段路径选择
  - [x] SubTask 1.3: 新增 `OutputProperty` 接口，定义对象属性结构（名称、类型、必填、子属性）
  - [x] SubTask 1.4: 新增 `FieldMapping` 接口，定义字段映射关系

- [x] Task 2: 创建输出属性配置组件
  - [x] SubTask 2.1: 创建 `OutputPropertiesEditor.vue` 组件，用于配置对象输出属性
  - [x] SubTask 2.2: 创建 `OutputPropertyItem.vue` 组件，支持递归显示嵌套属性
  - [x] SubTask 2.3: 实现属性的添加、编辑、删除、排序功能
  - [x] SubTask 2.4: 实现属性类型的下拉选择（支持基础类型和对象类型）

- [x] Task 3: 创建输入字段选择组件
  - [x] SubTask 3.1: 创建 `InputFieldSelector.vue` 组件，支持从上游节点选择字段
  - [x] SubTask 3.2: 实现上游节点列表获取逻辑（基于连接关系）
  - [x] SubTask 3.3: 实现节点展开/折叠显示输出字段
  - [x] SubTask 3.4: 实现字段选择状态管理（单选/多选模式）
  - [x] SubTask 3.5: 实现对象类型字段的子属性展开显示

- [x] Task 4: 创建字段映射可视化组件
  - [x] SubTask 4.1: 创建 `FieldMappingPreview.vue` 组件，展示输入输出映射关系
  - [x] SubTask 4.2: 实现类型匹配状态的可视化标识（匹配/不匹配/部分匹配）
  - [x] SubTask 4.3: 实现映射关系的树形展示

- [x] Task 5: 重构节点配置面板
  - [x] SubTask 5.1: 重构 `NodeConfig.vue` 输入配置区域，集成 `InputFieldSelector` 组件
  - [x] SubTask 5.2: 重构 `NodeConfig.vue` 输出配置区域，集成 `OutputPropertiesEditor` 组件
  - [x] SubTask 5.3: 添加字段映射预览区域
  - [x] SubTask 5.4: 更新保存逻辑，保存输出属性配置和输入字段映射

- [x] Task 6: 实现类型校验机制
  - [x] SubTask 6.1: 创建 `typeUtils.ts` 工具文件，实现类型兼容性检查函数
  - [x] SubTask 6.2: 实现类型匹配校验逻辑
  - [x] SubTask 6.3: 实现类型不匹配时的警告提示
  - [x] SubTask 6.4: 在节点连接时自动触发类型校验

- [x] Task 7: 更新节点模型基类
  - [x] SubTask 7.1: 扩展 `BaseNodeModel`，添加 `outputProperties` 属性
  - [x] SubTask 7.2: 扩展 `BaseNodeModel`，添加 `inputFieldMappings` 属性
  - [x] SubTask 7.3: 实现获取输出字段列表的方法 `getOutputFields()`

# Task Dependencies

- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 1]
- [Task 4] depends on [Task 1]
- [Task 5] depends on [Task 2, Task 3, Task 4]
- [Task 6] depends on [Task 1]
- [Task 7] depends on [Task 1]
