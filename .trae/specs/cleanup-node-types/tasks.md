# Tasks

- [x] Task 1: 删除输入节点相关文件和代码
  - [x] SubTask 1.1: 删除 `src/nodes/input/index.ts` 文件
  - [x] SubTask 1.2: 删除 `src/nodes/test/InputNodes.test.ts` 测试文件

- [x] Task 2: 删除处理节点相关文件和代码
  - [x] SubTask 2.1: 删除 `src/nodes/process/index.ts` 文件
  - [x] SubTask 2.2: 删除 `src/nodes/test/ProcessNodes.test.ts` 测试文件

- [x] Task 3: 删除存储节点相关文件和代码
  - [x] SubTask 3.1: 删除 `src/nodes/storage/index.ts` 文件
  - [x] SubTask 3.2: 删除 `src/nodes/test/StorageNodes.test.ts` 测试文件

- [x] Task 4: 修改输出节点，只保留 http-request
  - [x] SubTask 4.1: 修改 `src/nodes/output/index.ts`，删除 mqtt-output 和 debug-output 注册
  - [x] SubTask 4.2: 修改 `src/nodes/test/OutputNodes.test.ts`，删除相关测试

- [x] Task 5: 清理执行器代码
  - [x] SubTask 5.1: 删除 `src/nodes/executors/index.ts` 中所有被删除节点的执行器函数
  - [x] SubTask 5.2: 删除 nodeExecutors Map 中对应的注册

- [x] Task 6: 清理节点注册和导出
  - [x] SubTask 6.1: 修改 `src/nodes/index.ts`，删除 input, process, storage 的导入和导出
  - [x] SubTask 6.2: 修改 `src/nodes/registry.ts`，删除 input, process, storage 类别

- [x] Task 7: 清理配置文件
  - [x] SubTask 7.1: 修改 `src/config/nodeConfigSchemas.ts`，删除被删除节点的配置模式
  - [x] SubTask 7.2: 修改 `src/config/nodeConstants.ts`，删除被删除节点的图标和标签映射
  - [x] SubTask 7.3: 修改 `src/config/nodeUsageGuides.ts`，删除被删除节点的使用指南

- [x] Task 8: 清理其他相关代码
  - [x] SubTask 8.1: 修改 `src/composables/useNodeConfig.ts`，删除 isHttpInputNode 相关代码
  - [x] SubTask 8.2: 删除 `src/nodes/examples/` 文件夹（包括 sample-flow.json 和 sample-node-config.json）

- [x] Task 9: 验证和测试
  - [x] SubTask 9.1: 运行类型检查确保无错误
  - [x] SubTask 9.2: 运行测试确保通过

# Task Dependencies
- Task 1, Task 2, Task 3, Task 4 可以并行执行
- Task 5 依赖于 Task 1, Task 2, Task 3, Task 4
- Task 6 依赖于 Task 5
- Task 7 可以与 Task 5 并行执行
- Task 8 可以与 Task 5, Task 6, Task 7 并行执行
- Task 9 依赖于所有其他任务完成
