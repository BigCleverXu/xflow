# 修复输出变量字符串类型转换问题

## Why
当出参定义字符串类型引用了请求节点的 `data` 属性（一个对象）时，类型转换使用 `String(value)` 导致输出变成 `"[object Object]"` 而不是正确的 JSON 字符串。

## What Changes
- 修改 `end-node.executor.ts` 中的 `convertValueToType` 函数
- 当目标类型为 `string` 且源值为对象或数组时，使用 `JSON.stringify()` 而不是 `String()` 进行转换

## Impact
- Affected code: `backend/src/modules/workflow/executors/nodes/end-node.executor.ts`
- Affected tests: 需要新增单元测试 `end-node.executor.spec.ts`

## ADDED Requirements

### Requirement: 字符串类型转换
当输出变量定义为字符串类型，且引用的源数据为对象或数组时，系统 SHALL 将其转换为 JSON 字符串格式。

#### Scenario: 对象转字符串
- **GIVEN** 输出变量定义为字符串类型
- **AND** 引用的源数据是一个对象 `{ userId: 1, id: 1, title: "test", completed: false }`
- **WHEN** 执行结束节点
- **THEN** 输出应为 `'{"userId":1,"id":1,"title":"test","completed":false}'`

#### Scenario: 数组转字符串
- **GIVEN** 输出变量定义为字符串类型
- **AND** 引用的源数据是一个数组 `[1, 2, 3]`
- **WHEN** 执行结束节点
- **THEN** 输出应为 `'[1,2,3]'`

#### Scenario: 基本类型保持不变
- **GIVEN** 输出变量定义为字符串类型
- **AND** 引用的源数据是基本类型（数字、布尔值、字符串）
- **WHEN** 执行结束节点
- **THEN** 输出应为 `String(value)` 的结果

## MODIFIED Requirements

### Requirement: 类型转换函数
`convertValueToType` 函数 SHALL 正确处理对象和数组到字符串的转换。

**修改前**:
```typescript
case DataType.STRING:
  convertedValue = String(value);
  break;
```

**修改后**:
```typescript
case DataType.STRING:
  if (typeof value === 'object' && value !== null) {
    convertedValue = JSON.stringify(value);
  } else {
    convertedValue = String(value);
  }
  break;
```
