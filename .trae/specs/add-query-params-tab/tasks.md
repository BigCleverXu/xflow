# Tasks

- [x] Task 1: 添加QueryParamMapping类型定义和Schema
  - [x] SubTask 1.1: 在`src/types/model/node.ts`中添加`QueryParamMapping`接口定义
  - [x] SubTask 1.2: 在`src/schemas/httpParamsSchema.ts`中添加`queryParamSchema`和`queryParamsSchema`
  - [x] SubTask 1.3: 添加`uniqueQueryParamsSchema`用于验证参数名唯一性

- [x] Task 2: 创建QueryParamsEditor组件
  - [x] SubTask 2.1: 创建`src/components/QueryParamsEditor.vue`组件
  - [x] SubTask 2.2: 实现表格布局（参数名称、参数值、操作三列）
  - [x] SubTask 2.3: 实现添加参数功能
  - [x] SubTask 2.4: 实现删除参数功能
  - [x] SubTask 2.5: 集成ValueSourceSelector组件支持固定值和节点引用
  - [x] SubTask 2.6: 实现参数名称验证（空值、格式、重复）
  - [x] SubTask 2.7: 实现响应式布局（桌面端表格、移动端卡片）

- [x] Task 3: 更新HttpParamsConfig组件
  - [x] SubTask 3.1: 添加`queryParams`属性到Props接口
  - [x] SubTask 3.2: 添加`update:queryParams`事件
  - [x] SubTask 3.3: 将选项卡网格布局从3列改为4列
  - [x] SubTask 3.4: 添加"请求参数"选项卡触发器
  - [x] SubTask 3.5: 添加QueryParamsEditor组件到选项卡内容

- [x] Task 4: 更新后端HTTP执行器
  - [x] SubTask 4.1: 在`http-node.executor.ts`中添加`queryParams`参数处理
  - [x] SubTask 4.2: 实现查询参数与URL合并逻辑
  - [x] SubTask 4.3: 实现查询参数值解析（固定值和节点引用）

- [x] Task 5: 编写单元测试
  - [x] SubTask 5.1: 创建`tests/components/QueryParamsEditor.test.ts`测试文件
  - [x] SubTask 5.2: 测试添加/删除参数功能
  - [x] SubTask 5.3: 测试参数验证功能

# Task Dependencies
- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 2]
- [Task 4] depends on [Task 1]
- [Task 5] depends on [Task 2]
