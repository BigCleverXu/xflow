# Tasks

- [x] Task 1: 修复文本搜索功能
  - [x] SubTask 1.1: 修改 handleSearchChange 方法，添加 applyFilters() 调用
  - [x] SubTask 1.2: 测试文本搜索功能是否正常工作

- [x] Task 2: 修复时间范围搜索功能
  - [x] SubTask 2.1: 添加 currentTimeRange 计算属性，根据 filter 状态确定当前时间范围
  - [x] SubTask 2.2: 修改时间范围 Select 组件绑定，使用 currentTimeRange
  - [x] SubTask 2.3: 测试时间范围选择功能是否正常工作

- [x] Task 3: 验证修复效果
  - [x] SubTask 3.1: 测试文本搜索与时间范围搜索的组合使用
  - [x] SubTask 3.2: 测试清除筛选功能

# Task Dependencies
- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 1, Task 2]
