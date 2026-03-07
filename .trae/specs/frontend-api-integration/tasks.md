# Tasks

- [x] Task 1: 创建API服务层基础设施
  - [x] SubTask 1.1: 创建HTTP客户端封装（axios/fetch封装，请求拦截器，响应拦截器，错误处理）
  - [x] SubTask 1.2: 创建API响应类型定义（ApiResponse, PaginatedResult）
  - [x] SubTask 1.3: 创建API错误处理工具类

- [x] Task 2: 实现工作流基础API服务
  - [x] SubTask 2.1: 创建Workflow类型定义（对应后端Workflow实体）
  - [x] SubTask 2.2: 创建Workflow API服务（CRUD、发布、归档接口）
  - [x] SubTask 2.3: 编写Workflow API服务单元测试

- [x] Task 3: 实现工作流版本API服务
  - [x] SubTask 3.1: 创建WorkflowVersion类型定义
  - [x] SubTask 3.2: 创建WorkflowVersion API服务（创建版本、查询版本列表、版本回溯）
  - [x] SubTask 3.3: 编写WorkflowVersion API服务单元测试

- [x] Task 4: 实现工作流快照API服务
  - [x] SubTask 4.1: 创建WorkflowSnapshot类型定义
  - [x] SubTask 4.2: 创建WorkflowSnapshot API服务（创建快照、查询快照、恢复快照）
  - [x] SubTask 4.3: 编写WorkflowSnapshot API服务单元测试

- [x] Task 5: 实现工作流节点API服务
  - [x] SubTask 5.1: 创建WorkflowNode类型定义
  - [x] SubTask 5.2: 创建WorkflowNode API服务（创建节点、批量创建、查询、更新、删除）
  - [x] SubTask 5.3: 编写WorkflowNode API服务单元测试

- [x] Task 6: 实现工作流执行实例API服务
  - [x] SubTask 6.1: 创建WorkflowExecution类型定义和ExecutionStatus枚举
  - [x] SubTask 6.2: 创建WorkflowExecution API服务（创建实例、查询、状态更新、开始、完成、失败、取消）
  - [x] SubTask 6.3: 编写WorkflowExecution API服务单元测试

- [x] Task 7: 实现工作流执行日志API服务
  - [x] SubTask 7.1: 创建WorkflowExecutionLog类型定义和LogLevel枚举
  - [x] SubTask 7.2: 创建WorkflowExecutionLog API服务（创建日志、批量创建、查询、按级别/节点筛选）
  - [x] SubTask 7.3: 编写WorkflowExecutionLog API服务单元测试

- [x] Task 8: 实现工作流状态流转API服务
  - [x] SubTask 8.1: 创建WorkflowStatusHistory类型定义
  - [x] SubTask 8.2: 创建WorkflowStatusHistory API服务（创建记录、查询历史、查询最新状态）
  - [x] SubTask 8.3: 编写WorkflowStatusHistory API服务单元测试

- [x] Task 9: 创建路由配置
  - [x] SubTask 9.1: 安装并配置Vue Router
  - [x] SubTask 9.2: 创建路由配置文件（工作流列表、编辑器、执行历史等路由）
  - [x] SubTask 9.3: 创建路由守卫（可选）

- [x] Task 10: 创建工作流列表页面
  - [x] SubTask 10.1: 创建WorkflowList页面组件
  - [x] SubTask 10.2: 实现工作流列表展示（表格、分页、筛选）
  - [x] SubTask 10.3: 实现创建工作流对话框（表单验证）
  - [x] SubTask 10.4: 实现删除工作流确认对话框
  - [x] SubTask 10.5: 实现发布/归档操作
  - [x] SubTask 10.6: 编写WorkflowList页面单元测试

- [x] Task 11: 创建工作流编辑器页面
  - [x] SubTask 11.1: 创建WorkflowEditor页面组件
  - [x] SubTask 11.2: 集成现有FlowEditor组件
  - [x] SubTask 11.3: 实现从API加载工作流数据
  - [x] SubTask 11.4: 实现保存工作流到API（创建版本和快照）
  - [x] SubTask 11.5: 实现版本选择和切换功能
  - [x] SubTask 11.6: 编写WorkflowEditor页面单元测试

- [x] Task 12: 创建版本管理面板
  - [x] SubTask 12.1: 创建VersionPanel组件
  - [x] SubTask 12.2: 实现版本列表展示
  - [x] SubTask 12.3: 实现版本回溯功能
  - [x] SubTask 12.4: 实现版本对比功能（可选）
  - [x] SubTask 12.5: 编写VersionPanel组件单元测试

- [x] Task 13: 创建执行实例页面
  - [x] SubTask 13.1: 创建ExecutionList页面组件
  - [x] SubTask 13.2: 实现执行实例列表展示（表格、分页、状态筛选）
  - [x] SubTask 13.3: 创建ExecutionDetail页面组件
  - [x] SubTask 13.4: 实现执行详情展示（状态、结果、错误信息）
  - [x] SubTask 13.5: 实现执行操作（开始、完成、失败、取消）
  - [x] SubTask 13.6: 编写执行页面单元测试

- [x] Task 14: 创建执行日志面板
  - [x] SubTask 14.1: 创建ExecutionLogPanel组件
  - [x] SubTask 14.2: 实现日志列表展示（虚拟滚动优化）
  - [x] SubTask 14.3: 实现日志级别筛选
  - [x] SubTask 14.4: 实现日志节点筛选
  - [x] SubTask 14.5: 实现日志详情展开
  - [x] SubTask 14.6: 编写ExecutionLogPanel组件单元测试

- [x] Task 15: 创建状态流转历史面板
  - [x] SubTask 15.1: 创建StatusHistoryPanel组件
  - [x] SubTask 15.2: 实现状态历史时间线展示
  - [x] SubTask 15.3: 编写StatusHistoryPanel组件单元测试

- [x] Task 16: 更新现有组件以支持API数据
  - [x] SubTask 16.1: 更新App.vue集成路由
  - [x] SubTask 16.2: 更新FlowEditor组件支持API数据加载和保存
  - [x] SubTask 16.3: 更新FlowStore支持API数据管理
  - [x] SubTask 16.4: 更新LogStore支持API日志数据

- [x] Task 17: 实现全局错误处理和加载状态
  - [x] SubTask 17.1: 创建全局错误处理composable
  - [x] SubTask 17.2: 创建全局加载状态composable
  - [x] SubTask 17.3: 创建Toast通知组件集成

- [x] Task 18: 集成测试和验证
  - [x] SubTask 18.1: 运行所有单元测试确保通过
  - [x] SubTask 18.2: 手动测试所有页面功能
  - [x] SubTask 18.3: 验证API对接正确性
  - [x] SubTask 18.4: 检查测试覆盖率是否达到80%

# Task Dependencies

- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 1]
- [Task 4] depends on [Task 1]
- [Task 5] depends on [Task 1]
- [Task 6] depends on [Task 1]
- [Task 7] depends on [Task 1]
- [Task 8] depends on [Task 1]
- [Task 9] depends on [Task 1]
- [Task 10] depends on [Task 2, Task 9]
- [Task 11] depends on [Task 2, Task 3, Task 4, Task 5, Task 9]
- [Task 12] depends on [Task 3, Task 4]
- [Task 13] depends on [Task 6, Task 9]
- [Task 14] depends on [Task 7]
- [Task 15] depends on [Task 8]
- [Task 16] depends on [Task 10, Task 11, Task 9]
- [Task 17] depends on [Task 1]
- [Task 18] depends on [Task 10, Task 11, Task 12, Task 13, Task 14, Task 15, Task 16, Task 17]