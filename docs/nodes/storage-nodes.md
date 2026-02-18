# 存储节点文档

本文档详细介绍了系统中的三种存储节点：文件操作节点、数据库节点和上下文存储节点。

---

## 1. 文件操作节点 (file-storage)

### 节点基本功能描述

文件操作节点用于读写文件系统中的文件，支持多种文件操作和编码格式。注意：在浏览器环境中仅模拟执行。

### 核心参数配置说明

| 参数名 | 类型 | 取值范围 | 默认值 | 说明 |
|--------|------|----------|--------|------|
| operation | string | "read" \| "write" \| "append" \| "delete" | "read" | 文件操作类型 |
| filename | string | 有效文件路径 | "/tmp/data.txt" | 文件路径 |
| encoding | string | "utf8" \| "ascii" \| "base64" \| "hex" | "utf8" | 文件编码 |

#### 操作类型说明

| 操作 | 说明 | 输入要求 |
|------|------|----------|
| read | 读取文件内容 | 无 |
| write | 写入文件（覆盖） | 需要输入数据 |
| append | 追加到文件末尾 | 需要输入数据 |
| delete | 删除文件 | 无 |

### 输入/输出数据格式规范

- **输入**：任意类型（写入操作需要）
- **输出**：string 类型（读取操作）或 object 类型

```typescript
{
  operation: string   // 执行的操作
  filename: string    // 文件路径
  encoding: string    // 编码格式
  payload: any        // 输入数据
  timestamp: string   // 时间戳
}
```

- **输入锚点**：1个（左侧输入端口）
- **输出锚点**：1个（右侧输出端口）

### 典型应用场景示例

#### 场景1：读取配置文件

```json
{
  "operation": "read",
  "filename": "/config/app.json",
  "encoding": "utf8"
}
// 读取配置文件内容
```

#### 场景2：写入日志

```json
{
  "operation": "append",
  "filename": "/logs/app.log",
  "encoding": "utf8"
}
// 追加日志到文件
```

#### 场景3：Base64文件处理

```json
{
  "operation": "write",
  "filename": "/data/binary.dat",
  "encoding": "base64"
}
// 写入Base64编码数据
```

### 使用注意事项及限制条件

1. 浏览器环境不支持文件系统操作，仅模拟执行
2. 写入操作会覆盖现有文件
3. 路径需要具有读写权限
4. 大文件操作可能影响性能
5. 建议使用绝对路径

### 与其他节点的兼容性说明

- **可连接节点**：所有节点类型
- **输出数据类型**：DataType.STRING
- **连接数量**：可连接多个上游和下游节点

---

## 2. 数据库节点 (database-storage)

### 节点基本功能描述

数据库节点用于执行数据库查询和操作，支持多种数据库类型。注意：在浏览器环境中仅模拟执行。

### 核心参数配置说明

| 参数名 | 类型 | 取值范围 | 默认值 | 说明 |
|--------|------|----------|--------|------|
| dbType | string | "sqlite" \| "mysql" \| "postgresql" \| "mongodb" | "sqlite" | 数据库类型 |
| query | string | 有效SQL/查询语句 | "SELECT * FROM table" | 查询语句 |
| connection | string | 连接配置名 | "default" | 数据库连接名称 |

#### 数据库类型说明

| 类型 | 查询语法 | 适用场景 |
|------|----------|----------|
| sqlite | SQL | 嵌入式数据库 |
| mysql | SQL | Web应用数据库 |
| postgresql | SQL | 企业级数据库 |
| mongodb | MongoDB查询 | 文档数据库 |

### 输入/输出数据格式规范

- **输入**：任意类型（可用于参数化查询）
- **输出**：array 类型（查询结果）

```typescript
{
  dbType: string      // 数据库类型
  query: string       // 查询语句
  connection: string  // 连接名称
  payload: any        // 输入数据
  timestamp: string   // 时间戳
}
```

- **输入锚点**：1个（左侧输入端口）
- **输出锚点**：1个（右侧输出端口）

### 典型应用场景示例

#### 场景1：查询数据

```json
{
  "dbType": "mysql",
  "query": "SELECT * FROM users WHERE status = 'active'",
  "connection": "main_db"
}
// 查询活跃用户
```

#### 场景2：插入数据

```json
{
  "dbType": "postgresql",
  "query": "INSERT INTO logs (message, level) VALUES ($1, $2)",
  "connection": "log_db"
}
// 插入日志记录
```

#### 场景3：MongoDB查询

```json
{
  "dbType": "mongodb",
  "query": "{ \"status\": \"active\" }",
  "connection": "mongo_main"
}
// MongoDB文档查询
```

### 使用注意事项及限制条件

1. 浏览器环境不支持直接数据库操作，仅模拟执行
2. SQL注入风险，建议使用参数化查询
3. 连接配置需要在服务端预设
4. 大量数据查询需要分页处理
5. 事务支持取决于数据库类型

### 与其他节点的兼容性说明

- **可连接节点**：所有节点类型
- **输出数据类型**：DataType.ARRAY
- **连接数量**：可连接多个上游和下游节点

---

## 3. 上下文存储节点 (context-storage)

### 节点基本功能描述

上下文存储节点用于在流程执行过程中存储和检索数据，支持不同作用域的数据共享。

### 核心参数配置说明

| 参数名 | 类型 | 取值范围 | 默认值 | 说明 |
|--------|------|----------|--------|------|
| operation | string | "set" \| "get" \| "delete" | "set" | 存储操作类型 |
| key | string | 有效键名 | "data" | 存储键名 |
| scope | string | "flow" \| "global" \| "node" | "flow" | 作用域 |

#### 作用域说明

| 作用域 | 生命周期 | 可见范围 |
|--------|----------|----------|
| flow | 流程执行期间 | 当前流程所有节点 |
| global | 应用运行期间 | 所有流程 |
| node | 节点生命周期 | 当前节点 |

### 输入/输出数据格式规范

- **输入**：任意类型（set操作需要）
- **输出**：object 类型

```typescript
{
  operation: string   // 执行的操作
  key: string         // 存储键名
  scope: string       // 作用域
  value: any          // 存储的值
  timestamp: string   // 时间戳
}
```

- **输入锚点**：1个（左侧输入端口）
- **输出锚点**：1个（右侧输出端口）

### 典型应用场景示例

#### 场景1：存储中间结果

```json
{
  "operation": "set",
  "key": "processedData",
  "scope": "flow"
}
// 存储处理结果供后续节点使用
```

#### 场景2：获取共享数据

```json
{
  "operation": "get",
  "key": "config",
  "scope": "global"
}
// 获取全局配置
```

#### 场景3：清理临时数据

```json
{
  "operation": "delete",
  "key": "tempCache",
  "scope": "flow"
}
// 删除临时缓存
```

### 使用注意事项及限制条件

1. flow 作用域在流程结束后清空
2. global 作用域需要手动管理
3. 键名冲突会覆盖已有数据
4. 大量数据存储会影响内存
5. 建议及时清理不需要的数据

### 与其他节点的兼容性说明

- **可连接节点**：所有节点类型
- **输出数据类型**：DataType.ANY
- **连接数量**：可连接多个上游和下游节点
