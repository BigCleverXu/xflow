# Tasks

- [x] Task 1: 扩展节点配置Schema类型定义
  - [x] SubTask 1.1: 在 `src/config/nodeConfigSchemas.ts` 中添加新的字段类型 `url-with-selector`
  - [x] SubTask 1.2: 更新 `ConfigField` 类型定义，支持新字段类型

- [x] Task 2: 创建URL字段选择器组件
  - [x] SubTask 2.1: 创建 `src/components/UrlFieldSelector.vue` 组件
  - [x] SubTask 2.2: 实现上游节点属性选择器UI（基于Popover）
  - [x] SubTask 2.3: 实现节点属性列表展示（显示中文名称、隐藏ID）
  - [x] SubTask 2.4: 实现已选择属性的高亮标签显示
  - [x] SubTask 2.5: 实现属性引用的插入和删除功能

- [x] Task 3: 集成到NodeConfig组件
  - [x] SubTask 3.1: 在 `src/components/NodeConfig.vue` 中添加URL字段的特殊渲染逻辑
  - [x] SubTask 3.2: 传递必要的props（lf、nodeId）给UrlFieldSelector组件
  - [x] SubTask 3.3: 确保v-model双向绑定正常工作

- [x] Task 4: 实现属性引用格式化
  - [x] SubTask 4.1: 定义属性引用的存储格式（如 `{{nodeName.property}}` 或类似格式）
  - [x] SubTask 4.2: 实现属性引用的解析和渲染逻辑
  - [x] SubTask 4.3: 支持手动输入文本与属性引用混合

- [x] Task 5: 样式优化和交互完善
  - [x] SubTask 5.1: 实现高亮标签样式（蓝色背景、圆角、节点图标）
  - [x] SubTask 5.2: 添加hover效果和过渡动画
  - [x] SubTask 5.3: 实现空状态提示（无上游节点时）
  - [x] SubTask 5.4: 确保交互流畅，提供即时反馈

# Task Dependencies
- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 2]
- [Task 4] depends on [Task 2]
- [Task 5] depends on [Task 2, Task 3, Task 4]
