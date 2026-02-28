# Tasks

- [ ] Task 1: 创建类型定义文件 - 将BaseModel中的类型（ExtendedAnchorConfig、PortConfig、AnchorType）移动到types文件中
  - [ ] SubTask 1.1: 在src/types/model/目录下创建node-types.ts文件存放类型定义
  - [ ] SubTask 1.2: 从BaseModel中提取ExtendedAnchorConfig、PortConfig、AnchorType类型

- [ ] Task 2: 删除BaseModel文件 - 删除src/nodes/base/BaseModel.ts
  - [ ] SubTask 2.1: 删除BaseModel.ts文件

- [ ] Task 3: 更新index.ts导出 - 从src/nodes/base/index.ts中移除BaseModel导出
  - [ ] SubTask 3.1: 编辑index.ts，移除export * from './BaseModel'

- [ ] Task 4: 更新测试文件引用 - 更新测试文件中对BaseModel类型的引用
  - [ ] SubTask 4.1: 更新SwitchNode.test.ts的import
  - [ ] SubTask 4.2: 更新PortManagement.test.ts的import

- [ ] Task 5: 验证构建 - 运行构建确保没有错误
  - [ ] SubTask 5.1: 运行pnpm run build验证

- [ ] Task 6: 运行测试 - 确保测试通过
  - [ ] SubTask 6.1: 运行pnpm run test验证
