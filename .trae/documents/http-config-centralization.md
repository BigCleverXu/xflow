# HTTP请求节点配置集中化管理计划

## 背景
当前HTTP请求节点相关配置分散在多个文件中，存在硬编码问题。需要进行配置集中化管理，提升系统可维护性。

## 当前硬编码配置分布

### 1. nodeConfigSchemas.ts
- HTTP方法列表: `['GET', 'POST', 'PUT', 'DELETE', 'PATCH']`
- 配置字段定义

### 2. httpNode.ts (执行器)
- 默认URL: `'http://localhost:1880/api'`
- 默认超时: `5000`
- 默认Content-Type: `'application/json'`

### 3. HeadersEditor.vue
- 预设请求头列表 (Content-Type, Accept, User-Agent等)
- 预设值选项

### 4. AuthParamsEditor.vue
- 预设认证模板 (Bearer Token, Basic Auth, API Key)
- 模板描述信息

### 5. BodyParamsEditor.vue
- 内容类型选项 (JSON, Form-Data, x-www-form-urlencoded)

### 6. colors.ts
- HTTP方法颜色映射

## 实施计划

### Task 1: 创建HTTP配置文件
创建 `src/config/httpConfig.ts`，集中管理所有HTTP相关配置：

```typescript
// HTTP方法配置
export const HTTP_METHODS = ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'] as const

// 默认值配置
export const HTTP_DEFAULTS = {
  url: 'http://localhost:1880/api',
  timeout: 5000,
  contentType: 'application/json'
}

// 预设请求头配置
export const HTTP_PRESET_HEADERS = [...]

// 预设认证模板配置
export const HTTP_AUTH_PRESETS = [...]

// 请求体内容类型配置
export const HTTP_CONTENT_TYPES = [...]

// HTTP方法颜色配置
export const HTTP_METHOD_COLORS = {...}
```

### Task 2: 更新 nodeConfigSchemas.ts
- 引用集中配置中的 HTTP_METHODS
- 更新类型定义确保类型安全

### Task 3: 更新 httpNode.ts 执行器
- 引用集中配置中的默认值
- 移除硬编码

### Task 4: 更新 HeadersEditor.vue
- 引用集中配置中的预设请求头
- 移除组件内硬编码

### Task 5: 更新 AuthParamsEditor.vue
- 引用集中配置中的预设认证模板
- 移除组件内硬编码

### Task 6: 更新 BodyParamsEditor.vue
- 引用集中配置中的内容类型选项
- 移除组件内硬编码

### Task 7: 更新 colors.ts
- 将HTTP方法颜色迁移至集中配置
- 保持向后兼容

### Task 8: 验证与测试
- 运行 lint 检查
- 验证功能正常

## 文件变更清单

| 文件 | 操作 |
|------|------|
| `src/config/httpConfig.ts` | 新建 |
| `src/config/nodeConfigSchemas.ts` | 修改 |
| `src/nodes/executors/nodes/httpNode.ts` | 修改 |
| `src/components/HeadersEditor.vue` | 修改 |
| `src/components/AuthParamsEditor.vue` | 修改 |
| `src/components/BodyParamsEditor.vue` | 修改 |
| `src/config/colors.ts` | 修改 |

## 预期收益
1. 配置集中管理，便于维护
2. 减少代码重复
3. 类型安全增强
4. 未来扩展更便捷
