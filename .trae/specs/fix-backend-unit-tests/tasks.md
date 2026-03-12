# Tasks

- [x] Task 1: 修复 prisma.service.spec.ts 类型错误
  - [x] SubTask 1.1: 修复 addSoftDeleteFilter 测试中的类型问题

- [x] Task 2: 修复 workflow-version.service.spec.ts
  - [x] SubTask 2.1: 在 mockPrismaService 中添加 findUniqueWithSoftDelete mock

- [x] Task 3: 修复 workflow-execution.service.spec.ts
  - [x] SubTask 3.1: 在 mockPrismaService 中添加 findUniqueWithSoftDelete mock

- [x] Task 4: 运行所有测试验证
  - [x] SubTask 4.1: 运行 pnpm run test 确保所有测试通过

# Task Dependencies
- [Task 4] depends on [Task 1, Task 2, Task 3]
