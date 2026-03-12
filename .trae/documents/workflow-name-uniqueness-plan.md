# 工作流名称唯一性优化计划

## 问题分析

当前工作流的 `name` 字段**没有唯一性约束**，存在以下问题：

1. **数据库层面**: `schema.prisma` 中 `name` 字段没有 `@unique` 约束
2. **服务层面**: 创建和更新工作流时，没有检查名称是否已存在
3. **用户体验**: 可能导致同名工作流混淆，难以区分

## 优化方案

### 方案选择：应用层唯一性校验

考虑到系统使用**软删除**机制（`deletedAt` 字段），采用应用层校验更合适：
- 允许已删除的工作流名称被重新使用
- 未删除的工作流名称不能重复

### 实施步骤

#### 步骤1: 创建名称唯一性校验方法

**文件**: `backend/src/modules/workflow/workflow.service.ts`

新增私有方法 `checkNameUnique`:
```typescript
/**
 * 检查工作流名称唯一性
 * @param name 工作流名称
 * @param excludeId 排除的工作流ID（用于更新场景）
 * @throws BadRequestException 如果名称已存在
 */
private async checkNameUnique(name: string, excludeId?: string): Promise<void> {
  const existing = await this.prisma.workflow.findFirst({
    where: {
      name,
      deletedAt: null,
      ...(excludeId && { NOT: { id: excludeId } }),
    },
  });
  
  if (existing) {
    throw new BadRequestException(`工作流名称 "${name}" 已存在，请使用其他名称`);
  }
}
```

#### 步骤2: 修改创建工作流方法

**文件**: `backend/src/modules/workflow/workflow.service.ts`

在 `create` 方法中调用名称唯一性校验：

```typescript
async create(createWorkflowDto: CreateWorkflowDto) {
  // 新增：检查名称唯一性
  await this.checkNameUnique(createWorkflowDto.name);
  
  return this.prisma.$transaction(async (tx) => {
    // ... 原有创建逻辑
  });
}
```

#### 步骤3: 修改更新工作流方法

**文件**: `backend/src/modules/workflow/workflow.service.ts`

在 `update` 方法中，当更新名称时检查唯一性：

```typescript
async update(id: string, updateWorkflowDto: UpdateWorkflowDto) {
  await this.findOne(id);
  
  // 新增：如果更新名称，检查唯一性
  if (updateWorkflowDto.name) {
    await this.checkNameUnique(updateWorkflowDto.name, id);
  }
  
  return await this.prisma.workflow.update({
    where: { id },
    data: updateWorkflowDto,
  });
}
```

#### 步骤4: 添加单元测试

**文件**: `backend/src/modules/workflow/workflow.service.spec.ts`（如存在则修改，否则新建）

测试用例：
1. 创建工作流时，名称重复应抛出异常
2. 更新工作流时，名称与其他工作流重复应抛出异常
3. 更新工作流时，名称与自身相同应允许
4. 已删除工作流的名称可以被重新使用

## 涉及文件

| 文件路径 | 操作 |
|----------|------|
| `backend/src/modules/workflow/workflow.service.ts` | 修改 |
| `backend/src/modules/workflow/workflow.service.spec.ts` | 新建/修改 |

## 注意事项

1. **软删除兼容**: 只检查 `deletedAt: null` 的记录，允许复用已删除工作流的名称
2. **事务安全**: 名称检查在事务外进行，避免长事务
3. **错误提示**: 提供清晰的中文错误信息
4. **性能考虑**: 名称唯一性查询使用索引，性能影响小

## 验证方式

1. 运行单元测试: `pnpm run test`
2. 运行代码检查: `pnpm run lint`
3. 手动测试:
   - 创建同名工作流，应返回 400 错误
   - 更新工作流名称为已存在的名称，应返回 400 错误
