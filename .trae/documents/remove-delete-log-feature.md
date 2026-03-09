# 移除删除日志功能计划

## 概述
移除页面上删除日志的按钮、方法、图标，以及相关的后端接口。

## 需要移除的内容

### 前端部分

#### 1. LogPanel.vue
- **移除清空日志按钮**（第347-349行）
  - 移除 `Trash2` 图标的导入
  - 移除按钮元素及其点击事件
- **移除确认对话框**（第353-364行）
  - 移除 `AlertDialog` 组件
  - 移除 `showClearConfirm` 状态变量（第25行）
  - 移除 `handleClearConfirm` 方法（第230-233行）
- **移除 clearLogs 的引用**（第17行）

#### 2. stores/log.ts
- **移除 clearLogs 方法**（第201-204行）
- **从 return 中移除 clearLogs 导出**（第529行）

#### 3. api/workflow-execution-log.ts
- **移除 removeByExecution 函数**（第30-32行）

### 后端部分

#### 1. workflow-execution-log.controller.ts
- **移除 Delete 装饰器导入**（第7行）
- **移除 removeByExecution 端点**（第293-305行）

#### 2. workflow-execution-log.service.ts
- **移除 removeByExecution 方法**（第225-228行）

#### 3. 测试文件
- **workflow-execution-log.controller.spec.ts**
  - 移除 removeByExecution 相关测试（第49行、第506-543行）
- **workflow-execution-log.service.spec.ts**
  - 移除 removeByExecution 相关测试（第305-329行）

## 实施步骤

1. 修改前端 LogPanel.vue，移除清空日志按钮和相关逻辑
2. 修改前端 stores/log.ts，移除 clearLogs 方法
3. 修改前端 api/workflow-execution-log.ts，移除 removeByExecution 函数
4. 修改后端 controller，移除删除日志端点
5. 修改后端 service，移除删除日志方法
6. 修改后端测试文件，移除相关测试用例

## 验证步骤

1. 运行前端 lint 检查：`pnpm run lint`
2. 运行前端测试：`pnpm run test`
3. 确保页面正常显示，删除日志按钮已移除
