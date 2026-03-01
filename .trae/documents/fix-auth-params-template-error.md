# 修复AuthParamsEditor.vue模板语法错误

## 问题分析

在 `AuthParamsEditor.vue` 文件第174-175行，使用了错误的模板语法来转义双花括号：

```vue
<code class="bg-gray-100 px-1 rounded">{{"{{"}}nodeId.fieldPath{{"}}"}}</code>
```

这种写法在Vue模板解析时会导致 "Unterminated string constant" 错误。

## 解决方案

使用 Vue 的 `v-text` 指令或使用正确的字符串拼接方式来显示双花括号。

### 方案1：使用 v-text 指令
```vue
<code class="bg-gray-100 px-1 rounded" v-text="'{{nodeId.fieldPath}}'"></code>
```

### 方案2：使用计算属性或方法
在script中定义一个常量，然后在模板中引用。

### 方案3：使用 HTML 实体
使用 `&#123;&#123;` 和 `&#125;&#125;` 来表示花括号。

## 实现步骤

1. 修改 `AuthParamsEditor.vue` 第174-175行，使用 `v-text` 指令替代当前语法
2. 运行 lint 检查确保语法正确
3. 运行测试验证功能正常
