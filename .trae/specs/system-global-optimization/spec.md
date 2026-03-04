# 系统全局优化 Spec

## Why
当前系统存在两个需要优化的问题：
1. 日志记录包含大量节点ID信息，导致日志数据量过大且可读性差
2. 节点变量、属性及请求头的key值定义缺少强制校验，用户可能保存空key导致系统异常

## What Changes
- [ ] 日志优化：修改日志记录机制，在保存inputData属性内容时自动过滤节点ID信息
- [ ] 属性管理：实现节点变量、属性及请求头的强制key值定义校验，阻止空key值保存
- [ ] 测试保障：为上述两项优化编写单元测试并执行回归测试

## Impact
- Affected specs: 节点执行器日志记录、参数编辑器验证逻辑
- Affected code:
  - `src/nodes/executors/nodes/*.ts` - 各节点执行器
  - `src/utils/` - 工具函数
  - `src/components/` - 参数编辑器组件

## ADDED Requirements

### Requirement: 日志数据过滤优化
系统应在记录日志时自动过滤inputData中的节点ID引用信息，减少日志体积并提升可读性。

#### Scenario: HTTP请求节点日志记录
- **GIVEN** 用户执行HTTP请求节点
- **WHEN** 系统记录执行日志时
- **THEN** inputData中的节点ID信息应被过滤，只保留业务数据

#### Scenario: 条件节点日志记录
- **GIVEN** 用户执行条件判断节点
- **WHEN** 系统记录执行日志时
- **THEN** inputData中的节点ID信息应被过滤，只保留业务数据

### Requirement: 节点属性key值强制校验
系统应强制要求节点变量、属性及请求头必须定义有效的key值，空key值应被阻止保存。

#### Scenario: 请求体参数空key值保存
- **GIVEN** 用户在请求体参数编辑器中添加新参数
- **WHEN** 用户尝试保存空key值的参数
- **THEN** 系统应显示错误提示，阻止保存操作

#### Scenario: 请求头参数空key值保存
- **GIVEN** 用户在请求头编辑器中添加新请求头
- **WHEN** 用户尝试保存空key值的请求头
- **THEN** 系统应显示错误提示，阻止保存操作

## MODIFIED Requirements

### Requirement: 参数编辑器验证增强
现有的参数编辑器需要增强验证逻辑，在保存前检查所有参数的key值是否有效。

## REMOVED Requirements
无

## 验收标准
1. 日志文件中不包含节点ID引用信息（如"node_xxx的xxx属性"格式的引用）
2. 参数编辑器在key值为空时无法保存，并显示明确提示
3. 所有新增单元测试通过
4. 现有回归测试套件全部通过
