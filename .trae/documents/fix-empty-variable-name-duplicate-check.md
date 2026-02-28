# 修复空变量名重复检测问题

## 问题描述

在 `useNodeConfig.ts` 的 `findDuplicateVariableIds` 函数中，没有检查空变量名的情况，导致多个空变量名被错误地标记为重复。

## 问题代码位置

`src/composables/useNodeConfig.ts` 第 20-46 行的 `findDuplicateVariableIds` 函数：

```typescript
function findDuplicateVariableIds(variables: InputVariable[]): string[] {
  // ...
  function collectNames(vars: InputVariable[], parentPath: string = '') {
    for (const variable of vars) {
      // 问题：没有检查 variable.name 是否为空
      if (!nameMap.has(variable.name)) {
        nameMap.set(variable.name, [])
      }
      nameMap.get(variable.name)!.push(variable.id)
      // ...
    }
  }
  // ...
}
```

## 修复方案

在 `collectNames` 函数中添加空值检查，跳过空变量名：

```typescript
function collectNames(vars: InputVariable[], parentPath: string = '') {
  for (const variable of vars) {
    // 添加空值检查，跳过空变量名
    if (!variable.name || variable.name.trim() === '') continue
    
    const fullName = parentPath ? `${parentPath}.${variable.name}` : variable.name
    if (!nameMap.has(variable.name)) {
      nameMap.set(variable.name, [])
    }
    nameMap.get(variable.name)!.push(variable.id)
    if (variable.children && variable.children.length > 0) {
      collectNames(variable.children, fullName)
    }
  }
}
```

## 修改文件

* `src/composables/useNodeConfig.ts`：在 `findDuplicateVariableIds` 函数中添加空值检查

## 验证步骤

1. 运行 `pnpm run lint` 确保代码无错误
2. 测试空变量名不再被标记为重复
3. 测试非空重复变量名仍能正确检测

