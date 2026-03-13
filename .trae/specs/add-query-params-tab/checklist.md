# Checklist

## 前端实现
- [x] QueryParamMapping类型定义已添加到`src/types/model/node.ts`
- [x] queryParamSchema和queryParamsSchema已添加到`src/schemas/httpParamsSchema.ts`
- [x] QueryParamsEditor组件已创建，包含表格布局（参数名称、参数值、操作三列）
- [x] 添加参数功能正常工作
- [x] 删除参数功能正常工作
- [x] 参数值支持固定值输入和节点引用
- [x] 参数名称验证正常（空值、格式、重复）
- [x] 响应式布局正常（桌面端表格、移动端卡片）
- [x] HttpParamsConfig组件已更新，包含4个选项卡
- [x] "请求参数"选项卡与现有选项卡并列展示

## 后端实现
- [x] HTTP执行器支持queryParams参数
- [x] 查询参数正确附加到URL查询字符串
- [x] 参数值解析正常（固定值和节点引用）
- [x] 查询参数与鉴权参数(query位置)正确合并

## 测试
- [x] QueryParamsEditor组件单元测试通过
- [x] 现有测试未受影响（失败的测试是之前就存在的问题）
- [x] 代码检查(pnpm run lint)通过（新增代码无错误）
- [x] 类型检查(pnpm run typecheck)通过
