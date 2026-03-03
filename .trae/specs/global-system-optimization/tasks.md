# Tasks

- [x] Task 1: 创建统一的 UpstreamNodeSelector 组件
  - [x] SubTask 1.1: 分析 ValueSourceSelector.vue 中的级联选择器实现作为参考
  - [x] SubTask 1.2: 设计 UpstreamNodeSelector 组件的 Props 和 Events 接口
  - [x] SubTask 1.3: 实现核心级联导航逻辑（activePath、currentLevelOptions）
  - [x] SubTask 1.4: 实现展开与选择分离的交互逻辑
  - [x] SubTask 1.5: 实现空状态和加载状态显示
  - [x] SubTask 1.6: 添加数据类型标签显示功能
  - [x] SubTask 1.7: 编写组件单元测试

- [x] Task 2: 重构 OutputVariableItem.vue 使用统一组件
  - [x] SubTask 2.1: 移除 OutputVariableItem.vue 中的级联选择器实现代码
  - [x] SubTask 2.2: 引入 UpstreamNodeSelector 组件
  - [x] SubTask 2.3: 调整组件接口适配新组件
  - [x] SubTask 2.4: 更新相关测试用例

- [x] Task 3: 重构 UrlFieldSelector.vue 使用统一组件
  - [x] SubTask 3.1: 移除 UrlFieldSelector.vue 中的级联选择器实现代码
  - [x] SubTask 3.2: 引入 UpstreamNodeSelector 组件
  - [x] SubTask 3.3: 调整组件接口适配新组件
  - [x] SubTask 3.4: 更新相关测试用例

- [x] Task 4: 重构 SwitchRuleEditor.vue 使用统一组件
  - [x] SubTask 4.1: 移除 SwitchRuleEditor.vue 中的源属性选择弹窗代码
  - [x] SubTask 4.2: 引入 UpstreamNodeSelector 组件
  - [x] SubTask 4.3: 调整组件接口适配新组件
  - [x] SubTask 4.4: 更新相关测试用例

- [x] Task 5: 识别并删除冗余代码
  - [x] SubTask 5.1: 使用静态分析工具识别未使用的导出函数和方法
  - [x] SubTask 5.2: 检查并删除未使用的类型定义
  - [x] SubTask 5.3: 检查并删除未使用的工具函数
  - [x] SubTask 5.4: 清理未使用的导入语句
  - [x] SubTask 5.5: 删除与已移除功能相关的测试用例

- [x] Task 6: 全面测试验证
  - [x] SubTask 6.1: 运行 `pnpm run lint` 检查代码规范
  - [x] SubTask 6.2: 运行 `pnpm run test` 执行所有单元测试
  - [x] SubTask 6.3: 运行 `pnpm run build` 验证构建成功
  - [x] SubTask 6.4: 手动测试所有使用上游节点选择器的组件功能
  - [x] SubTask 6.5: 验证级联导航、选择、展开功能正常工作

# Task Dependencies
- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 1]
- [Task 4] depends on [Task 1]
- [Task 5] can run in parallel with [Task 1]
- [Task 6] depends on [Task 1, Task 2, Task 3, Task 4, Task 5]
