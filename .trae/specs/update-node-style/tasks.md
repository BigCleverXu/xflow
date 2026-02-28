# Tasks

- [x] Task 1: 创建节点样式配置系统
  - [x] SubTask 1.1: 扩展NodeStyleConfigItem接口，添加iconColor、headerBg、shadow、hoverShadow属性
  - [x] SubTask 1.2: 更新NodeStyleConfig配置，为各类型节点配置完整样式
  - [x] SubTask 1.3: 创建节点图标映射配置，关联节点类型与lucide-vue-next图标

- [x] Task 2: 创建HtmlNode基础视图类
  - [x] SubTask 2.1: 创建BaseNodeView类，继承HtmlNode
  - [x] SubTask 2.2: 实现卡片式HTML模板结构（头部、内容、端口区域）
  - [x] SubTask 2.3: 实现节点样式动态计算方法
  - [x] SubTask 2.4: 实现节点交互状态样式（悬停、选中、执行中）

- [x] Task 3: 重构现有节点实现
  - [x] SubTask 3.1: 更新BaseNodeModel，调整节点尺寸和样式方法
  - [x] SubTask 3.2: 重构开始节点（StartNodeModel），使用新的视图和样式
  - [x] SubTask 3.3: 重构结束节点（EndNodeModel），使用新的视图和样式
  - [x] SubTask 3.4: 重构HTTP请求节点，使用新的视图和样式
  - [x] SubTask 3.5: 重构条件判断节点（ConditionLogicNode），使用新的视图和样式
  - [x] SubTask 3.6: 重构开关节点（SwitchLogicNode），使用新的视图和样式
  - [x] SubTask 3.7: 重构延迟节点（DelayLogicNode），使用新的视图和样式

- [x] Task 4: 优化端口样式
  - [x] SubTask 4.1: 更新getAnchorStyle方法，优化端口视觉效果
  - [x] SubTask 4.2: 实现端口悬停放大效果
  - [x] SubTask 4.3: 保留条件端口的标签显示功能

- [x] Task 5: 更新LogicFlow初始化配置
  - [x] SubTask 5.1: 调整useLogicFlow中的全局样式配置
  - [x] SubTask 5.2: 配置节点选中样式和动画效果

- [x] Task 6: 测试验证
  - [x] SubTask 6.1: 验证各类型节点渲染正确
  - [x] SubTask 6.2: 验证节点交互状态效果
  - [x] SubTask 6.3: 验证端口连接功能正常
  - [x] SubTask 6.4: 验证流程执行动画效果

# Task Dependencies
- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 1, Task 2]
- [Task 4] depends on [Task 3]
- [Task 5] depends on [Task 3]
- [Task 6] depends on [Task 3, Task 4, Task 5]
