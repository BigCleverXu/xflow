# Checklist

## 中间件实现
- [x] PrismaService 中正确配置软删除中间件
- [x] 查询操作（findMany、findFirst、findUnique、count）自动过滤已删除记录
- [x] 删除操作（delete、deleteMany）自动转换为软删除
- [x] 支持 includeDeleted 选项查询已删除记录
- [x] 自动检测模型是否支持软删除
- [x] 事务中软删除逻辑正确工作

## 服务更新
- [x] WorkflowService.findAll 正确过滤已删除记录
- [x] WorkflowService.remove 正确执行软删除
- [x] WorkflowService.findOne 正确过滤已删除记录
- [x] WorkflowVersionService 查询正确处理软删除
- [x] WorkflowExecutionService 查询正确处理软删除

## 测试验证
- [x] 中间件单元测试通过
- [x] 现有测试无回归
- [x] 工作流列表不显示已删除记录
- [x] 删除工作流后记录仍存在数据库但 deletedAt 不为空
- [x] 代码检查（pnpm run lint）通过
