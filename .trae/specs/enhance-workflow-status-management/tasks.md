# Tasks

- [x] Task 1: 后端数据模型调整 - 为版本添加状态字段
  - [x] SubTask 1.1: 在WorkflowVersion实体中添加status字段，类型为枚举（draft/published），默认值为draft
  - [x] SubTask 1.2: 创建数据库迁移脚本，为现有版本数据添加status字段
  - [x] SubTask 1.3: 更新WorkflowVersion相关的DTO类型定义

- [x] Task 2: 后端版本状态管理逻辑实现
  - [x] SubTask 2.1: 修改workflow.service.ts的publish方法，发布时更新版本状态为published
  - [x] SubTask 2.2: 修改workflow-version.service.ts的copyVersion方法，复制时创建draft状态的新版本
  - [x] SubTask 2.3: 确保版本状态更新与工作流状态更新的事务一致性

- [x] Task 3: 前端类型定义更新
  - [x] SubTask 3.1: 在src/types/api/index.ts中添加VersionStatus类型定义
  - [x] SubTask 3.2: 更新WorkflowVersion接口，添加status字段

- [x] Task 4: 前端版本选择下拉框优化
  - [x] SubTask 4.1: 在WorkflowEditor.vue中为版本下拉项添加状态标识显示
  - [x] SubTask 4.2: 为不同状态设置不同的视觉样式（草稿灰色，已发布绿色）
  - [x] SubTask 4.3: 确保版本状态与工作流发布状态实时同步

- [x] Task 5: 前端编辑权限控制实现
  - [x] SubTask 5.1: 在WorkflowEditor.vue中添加isReadOnly计算属性，基于工作流状态判断
  - [x] SubTask 5.2: 为已发布工作流禁用节点编辑功能（FlowEditor组件）
  - [x] SubTask 5.3: 为已发布工作流禁用节点配置编辑功能（NodeConfig组件）
  - [x] SubTask 5.4: 为已发布工作流禁用"保存"按钮
  - [x] SubTask 5.5: 当用户尝试编辑已发布工作流时，显示提示信息和"复制版本"按钮

- [x] Task 6: 前端工作流列表状态显示优化
  - [x] SubTask 6.1: 确认WorkflowList.vue中的状态显示逻辑正确
  - [x] SubTask 6.2: 优化状态徽章样式，确保清晰醒目
  - [x] SubTask 6.3: 确保状态显示与工作流实际状态同步

- [x] Task 7: 后端单元测试
  - [x] SubTask 7.1: 为WorkflowVersion实体添加status字段的测试
  - [x] SubTask 7.2: 为publish方法更新版本状态的测试
  - [x] SubTask 7.3: 为copyVersion方法创建draft版本的测试
  - [x] SubTask 7.4: 运行所有后端单元测试，确保通过

- [x] Task 8: 前端单元测试
  - [x] SubTask 8.1: 为版本下拉框状态显示编写测试
  - [x] SubTask 8.2: 为编辑权限控制编写测试（草稿可编辑，已发布不可编辑）
  - [x] SubTask 8.3: 为工作流列表状态显示编写测试
  - [x] SubTask 8.4: 运行所有前端单元测试，确保通过

- [x] Task 9: 集成测试与验证
  - [x] SubTask 9.1: 测试版本创建时状态为draft
  - [x] SubTask 9.2: 测试发布时版本状态更新为published
  - [x] SubTask 9.3: 测试已发布工作流无法编辑，显示提示信息
  - [x] SubTask 9.4: 测试复制版本创建draft状态的新版本
  - [x] SubTask 9.5: 测试工作流列表状态显示正确
  - [x] SubTask 9.6: 测试版本下拉框状态显示正确且实时同步

- [x] Task 10: 代码质量检查
  - [x] SubTask 10.1: 运行lint检查，修复所有警告和错误
  - [x] SubTask 10.2: 运行TypeScript类型检查，确保无类型错误
  - [x] SubTask 10.3: 代码审查，确保符合项目编码规范

# Task Dependencies
- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 1]
- [Task 4] depends on [Task 3]
- [Task 5] depends on [Task 3]
- [Task 6] depends on [Task 3]
- [Task 7] depends on [Task 1, Task 2]
- [Task 8] depends on [Task 4, Task 5, Task 6]
- [Task 9] depends on [Task 7, Task 8]
- [Task 10] depends on [Task 9]
