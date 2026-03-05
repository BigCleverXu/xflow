# Tasks

- [x] Task 1: 创建HttpParamsConfig容器组件
  - [x] SubTask 1.1: 创建HttpParamsConfig.vue组件，使用Tabs组件实现标签页布局
  - [x] SubTask 1.2: 集成AuthParamsEditor、HeadersEditor、BodyParamsEditor三个子编辑器
  - [x] SubTask 1.3: 实现标签页切换时的状态保持

- [x] Task 2: 优化AuthParamsEditor鉴权参数编辑器
  - [x] SubTask 2.1: 实现按位置（Header/Query）分组展示功能
  - [x] SubTask 2.2: 添加常用认证预设模板（Bearer Token、Basic Auth、API Key）
  - [x] SubTask 2.3: 使用Collapsible组件实现分组折叠功能
  - [x] SubTask 2.4: 优化表格布局和样式

- [x] Task 3: 优化HeadersEditor请求头编辑器
  - [x] SubTask 3.1: 将预设请求头和自定义请求头分组展示
  - [x] SubTask 3.2: 优化预设请求头选择交互
  - [x] SubTask 3.3: 使用Collapsible组件收纳预设请求头
  - [x] SubTask 3.4: 统一表格样式和操作按钮

- [x] Task 4: 优化BodyParamsEditor请求体编辑器
  - [x] SubTask 4.1: 添加内容类型选择器（JSON、Form-Data、x-www-form-urlencoded）
  - [x] SubTask 4.2: 根据内容类型动态展示配置界面
  - [x] SubTask 4.3: 优化表格布局和样式
  - [x] SubTask 4.4: 添加参数分组展示功能

- [x] Task 5: 更新NodeConfig组件集成新布局
  - [x] SubTask 5.1: 替换原有的三个独立编辑器为HttpParamsConfig容器组件
  - [x] SubTask 5.2: 确保数据绑定和验证逻辑正常工作
  - [x] SubTask 5.3: 测试HTTP请求节点配置面板的整体效果

- [x] Task 6: 添加响应式布局支持
  - [x] SubTask 6.1: 为三个编辑器添加响应式样式
  - [x] SubTask 6.2: 小屏幕下表格转换为卡片式布局
  - [x] SubTask 6.3: 测试不同屏幕尺寸下的展示效果

# Task Dependencies

- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 1]
- [Task 4] depends on [Task 1]
- [Task 5] depends on [Task 2, Task 3, Task 4]
- [Task 6] depends on [Task 5]
