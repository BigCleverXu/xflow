# Tasks

## 阶段一：类型定义
- [x] Task 1: 在 `src/types/model/node.ts` 中添加 `AuthParamMapping` 类型定义

## 阶段二：创建编辑器组件
- [x] Task 2: 创建 `AuthParamsEditor.vue` 组件 - 参考 BodyParamsEditor.vue 实现

## 阶段三：集成到节点配置
- [x] Task 3: 更新 `nodeConfigSchemas.ts` - 移除旧字段，添加 `authParams` 字段
- [x] Task 4: 更新 `NodeConfig.vue` - 支持新的 `auth-params-editor` 类型

## 阶段四：更新执行逻辑
- [x] Task 5: 更新 `httpRequestNode.ts` - 适配新的鉴权配置格式

## 阶段五：验证
- [x] Task 6: 运行lint检查
- [x] Task 7: 运行测试
