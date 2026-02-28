# 删除BaseModel及其相关文件 Spec

## Why
当前项目存在BaseModel抽象类，但实际使用时BaseNodeModel和BaseHtmlNodeModel都直接继承自LogicFlow的RectNodeModel和HtmlNodeModel，并未使用BaseModel。BaseModel的存在增加了代码复杂度且未被实际使用，需要清理。

## What Changes
- 删除 `src/nodes/base/BaseModel.ts` 文件
- 从 `src/nodes/base/index.ts` 中移除对BaseModel的导出
- 更新测试文件中对BaseModel类型的引用
- 将 `ExtendedAnchorConfig`、`PortConfig`、`AnchorType` 类型移动到 `BaseHtmlNodeModel` 或新建类型文件中

## Impact
- Affected specs: 节点模型系统
- Affected code:
  - `src/nodes/base/BaseModel.ts` - 将被删除
  - `src/nodes/base/index.ts` - 移除导出
  - `src/nodes/test/SwitchNode.test.ts` - 更新import
  - `src/nodes/test/PortManagement.test.ts` - 更新import

## ADDED Requirements
无新增需求

## MODIFIED Requirements
无修改需求

## REMOVED Requirements

### Requirement: BaseModel类型
**Reason**: BaseModel未被实际使用，其功能已由BaseNodeModel和BaseHtmlNodeModel实现
**Migration**: 如需使用端口配置类型，请使用BaseHtmlNodeModel中定义或导出的类型
