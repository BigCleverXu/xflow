# HTTP客户端环境变量配置计划

## 问题分析

HTTP客户端模块在 `http-client.constants.ts` 中定义了多个环境变量配置项，但 `.env` 和 `.env.example` 文件中缺少这些配置，导致配置不完整且难以发现可配置项。

## 需要添加的环境变量

根据 `/Users/jackxu/Desktop/code/vue/workflow/backend/src/common/http-client/http-client.constants.ts` 中的定义，需要添加以下环境变量：

### 基础配置
| 变量名 | 说明 | 默认值 | 类型 |
|--------|------|--------|------|
| `HTTP_CLIENT_BASE_URL` | 基础URL | 无（可选） | string |
| `HTTP_CLIENT_TIMEOUT` | 请求超时时间(毫秒) | 30000 | number |
| `HTTP_CLIENT_MAX_REDIRECTS` | 最大重定向次数 | 5 | number |
| `HTTP_CLIENT_MAX_CONTENT_LENGTH` | 最大响应内容长度(字节) | 52428800 (50MB) | number |

### 连接池配置
| 变量名 | 说明 | 默认值 | 类型 |
|--------|------|--------|------|
| `HTTP_CLIENT_MAX_SOCKETS` | 最大套接字数量 | 50 | number |
| `HTTP_CLIENT_MAX_FREE_SOCKETS` | 最大空闲套接字数量 | 10 | number |
| `HTTP_CLIENT_KEEP_ALIVE` | 是否启用Keep-Alive | true | boolean |
| `HTTP_CLIENT_KEEP_ALIVE_MSECS` | Keep-Alive心跳间隔(毫秒) | 1000 | number |
| `HTTP_CLIENT_POOL_TIMEOUT` | 连接池超时时间(毫秒) | 60000 | number |

### 重试配置
| 变量名 | 说明 | 默认值 | 类型 |
|--------|------|--------|------|
| `HTTP_CLIENT_RETRIES` | 重试次数 | 3 | number |
| `HTTP_CLIENT_RETRY_DELAY` | 重试延迟(毫秒) | 1000 | number |

## 实施步骤

### 步骤1：更新 .env.example 文件
在 `/Users/jackxu/Desktop/code/vue/workflow/backend/.env.example` 文件末尾添加HTTP客户端配置示例：

```env
# HTTP Client Configuration
HTTP_CLIENT_BASE_URL=
HTTP_CLIENT_TIMEOUT=30000
HTTP_CLIENT_MAX_REDIRECTS=5
HTTP_CLIENT_MAX_CONTENT_LENGTH=52428800
HTTP_CLIENT_MAX_SOCKETS=50
HTTP_CLIENT_MAX_FREE_SOCKETS=10
HTTP_CLIENT_KEEP_ALIVE=true
HTTP_CLIENT_KEEP_ALIVE_MSECS=1000
HTTP_CLIENT_POOL_TIMEOUT=60000
HTTP_CLIENT_RETRIES=3
HTTP_CLIENT_RETRY_DELAY=1000
```

### 步骤2：更新 .env 文件
在 `/Users/jackxu/Desktop/code/vue/workflow/backend/.env` 文件末尾添加HTTP客户端配置：

```env
# HTTP Client Configuration
HTTP_CLIENT_BASE_URL=
HTTP_CLIENT_TIMEOUT=30000
HTTP_CLIENT_MAX_REDIRECTS=5
HTTP_CLIENT_MAX_CONTENT_LENGTH=52428800
HTTP_CLIENT_MAX_SOCKETS=50
HTTP_CLIENT_MAX_FREE_SOCKETS=10
HTTP_CLIENT_KEEP_ALIVE=true
HTTP_CLIENT_KEEP_ALIVE_MSECS=1000
HTTP_CLIENT_POOL_TIMEOUT=60000
HTTP_CLIENT_RETRIES=3
HTTP_CLIENT_RETRY_DELAY=1000
```

### 步骤3：验证配置
- 重启应用验证环境变量加载正常
- 确认HTTP客户端使用正确的配置值

## 配置说明

### 推荐配置值

**开发环境**：
- `HTTP_CLIENT_TIMEOUT`: 30000 (30秒)
- `HTTP_CLIENT_MAX_SOCKETS`: 50
- `HTTP_CLIENT_RETRIES`: 3

**生产环境**：
- `HTTP_CLIENT_TIMEOUT`: 可根据实际API响应时间调整
- `HTTP_CLIENT_MAX_SOCKETS`: 根据并发需求调整（建议100-200）
- `HTTP_CLIENT_RETRIES`: 保持3次，避免过度重试

### 注意事项

1. **HTTP_CLIENT_BASE_URL**：通常留空，让各个请求自行指定完整URL
2. **HTTP_CLIENT_KEEP_ALIVE**：生产环境建议保持 `true` 以提升性能
3. **HTTP_CLIENT_MAX_SOCKETS**：需要根据目标服务器的并发承受能力调整
4. **HTTP_CLIENT_RETRIES**：重试次数过多可能导致请求延迟增加

## 预期结果

- ✅ `.env.example` 包含完整的HTTP客户端配置示例
- ✅ `.env` 包含HTTP客户端默认配置
- ✅ 开发者可以轻松了解和修改HTTP客户端配置
- ✅ 配置文档更加完整
