export const nodeUsageGuides: Record<string, string> = {
  'start-node':
    '开始节点是流程的起点，用于定义流程的输入变量和初始数据。每个流程必须有且仅有一个开始节点。\n\n• 定义输入参数：配置流程所需的输入变量（如用户名、邮箱等）\n• 设置数据类型：为每个变量指定类型（字符串、数字、布尔值等）\n• 必填设置：标记哪些变量是必填的\n• 固定值：可为变量设置固定的默认值\n\n提示：开始节点不可删除，是整个流程的数据入口。',

  'end-node': '结束节点标记流程的终点，用于输出最终结果。一个流程可以有多个结束节点，用于不同的业务分支。\n\n• 输出格式：选择JSON或文本格式输出结果\n• 多分支结束：成功/失败场景可使用不同的结束节点\n• 数据透传：结束节点会输出上游节点传递的数据\n\n提示：结束节点后的连接节点不会被执行。',

  'http-input':
    'HTTP输入节点用于接收HTTP请求，作为流程的触发入口。支持配置HTTP方法、请求路径和监听端口。\n\n• 请求方法：GET（获取数据）、POST（创建数据）、PUT（更新数据）、DELETE（删除数据）\n• 路径配置：设置API端点路径，如 /api/users\n• 端口设置：默认1880端口，可根据需要修改\n• 跨域支持：支持CORS跨域请求配置\n\n输出数据包含：method、path、port、payload、timestamp\n\n提示：路径需要唯一，避免重复注册；请求超时默认30秒。',

  'mqtt-input':
    'MQTT订阅节点用于订阅MQTT消息，接收物联网设备或其他系统的消息推送。\n\n• Broker地址：格式为 mqtt://host:port 或 mqtts://（加密）\n• 主题配置：支持通配符 #（多级匹配）和 +（单级匹配）\n• QoS级别：\n  - QoS 0：最多一次，可能丢失，性能最高\n  - QoS 1：至少一次，可能重复，平衡选择\n  - QoS 2：恰好一次，保证送达，可靠性最高\n\n输出数据包含：broker、topic、qos、payload、timestamp\n\n提示：需确保Broker可访问；QoS 2会增加网络开销。',

  'inject-input':
    '定时器节点按设定的时间间隔自动触发流程执行，可配置触发间隔和初始负载数据。\n\n• 触发间隔：设置毫秒数，如60000表示每分钟触发一次\n• 负载数据：设置JSON格式的初始数据\n• 单次触发：间隔设为0时仅触发一次\n\n输出数据包含：interval、payload、timestamp\n\n提示：定时器在流程停止时会清除；大量定时器可能影响性能。',

  'http-request':
    'HTTP请求节点用于向外部HTTP服务发送请求，是与外部API服务交互的核心组件。\n\n• 请求方法：GET（获取）、POST（创建）、PUT（更新）、DELETE（删除）、PATCH（部分更新）\n• URL地址：完整的请求地址，建议使用HTTPS\n• 请求头：JSON格式，如 {"Authorization": "Bearer token"}\n• 请求体：POST/PUT/PATCH时使用，JSON格式\n• 超时设置：毫秒数，建议根据网络状况设置\n\n输出数据包含：status（状态码）、statusText、headers、data（响应体）、duration（耗时）\n\n提示：跨域请求需服务端支持CORS；敏感信息建议使用环境变量存储。',

  'mqtt-output':
    'MQTT发布节点用于向MQTT Broker发布消息，是物联网场景下的核心输出组件。\n\n• Broker地址：格式为 mqtt://host:port\n• 主题配置：发布消息的目标主题\n• QoS级别：0（最多一次）、1（至少一次）、2（恰好一次）\n• 保留消息：retain=true会保留最后一条消息给新订阅者\n\n典型场景：设备控制命令、状态广播、告警通知\n\n提示：建议使用层次化主题结构，如 devices/{device_id}/status；生产环境建议启用认证。',

  'debug-output':
    '调试输出节点用于在流程执行过程中输出数据，便于开发和调试。\n\n• 输出格式：\n  - auto：自动检测类型并格式化\n  - json：强制JSON格式化输出\n  - string：字符串形式输出\n• 激活状态：active=false时节点跳过执行，数据直接透传\n\n典型场景：查看中间数据、调试流程逻辑、验证数据格式\n\n提示：生产环境建议禁用或删除调试节点；大对象输出可能影响性能。',

  'function-process':
    '函数处理节点允许编写自定义JavaScript代码来处理数据，提供最大的灵活性。\n\n• 函数代码：在沙箱环境中执行的JavaScript代码\n• 超时设置：执行超时时间，默认5000毫秒\n\n可用上下文：\n• msg.payload：输入数据\n• msg.properties：节点属性\n• return：返回值作为输出数据\n\n示例：return { original: msg.payload, processed: msg.payload * 2 };\n\n提示：代码在沙箱中执行，无法访问外部API；注意处理异常情况。',

  'template-process':
    '模板处理节点使用模板引擎格式化数据，支持Mustache和JSONata两种格式。\n\n• 模板内容：使用变量占位符，如 {{payload.name}}\n• 格式选择：\n  - mustache：简单模板替换，适合文本格式化\n  - jsonata：强大的JSON查询和转换语言\n\nMustache示例：Hello, {{payload.name}}!\n\n提示：模板变量从上游节点的输出数据中获取。',

  'convert-process':
    '数据转换节点用于在不同数据类型之间进行转换。\n\n• 操作类型：\n  - toString：转换为字符串\n  - toNumber：转换为数字\n  - toBoolean：转换为布尔值\n  - toJSON：转换为JSON字符串\n  - parseJSON：解析JSON字符串\n• 编码设置：utf8、ascii、base64\n\n典型场景：数据格式统一、API数据适配、编码转换\n\n提示：转换失败时会抛出错误，建议添加错误处理。',

  'condition-logic':
    '条件判断节点根据条件表达式的结果选择不同的执行分支，支持简单表达式和规则配置两种模式。\n\n• 条件表达式：JavaScript表达式，如 msg.payload > 10\n• 规则配置：可视化配置多个条件规则\n\n输出端口：\n• 绿色端口（true）：条件满足时执行\n• 红色端口（false）：条件不满足时执行\n\n规则类型：等于、不等于、大于、小于、包含、为空等\n\n提示：表达式模式使用new Function执行，注意安全风险；建议优先使用规则配置模式。',

  'switch-logic':
    '开关节点根据条件进行多路分支选择，支持多个条件和条件组。\n\n' +
    '• 条件配置：添加多个条件规则，每个条件对应一个输出端口\n' +
    '• 运算符：支持等于、不等于、大于、小于、包含、正则匹配等\n' +
    '• 优先级：条件按从上到下的顺序评估，第一个匹配的条件生效\n' +
    '• 条件组：创建条件组实现复杂的 AND/OR 逻辑组合\n' +
    '• 默认输出：所有条件都不满足时，从默认端口输出\n\n' +
    '输出端口：每个启用的条件对应一个输出端口，末尾为默认端口\n\n' +
    '提示：禁用的条件不会生成输出端口；条件组支持最多 3 层嵌套。',

  'delay-logic':
    '延迟节点用于暂停流程执行指定的时间，适用于定时控制、限流等场景。\n\n• 延迟时间：数值，如 5000\n• 时间单位：\n  - milliseconds：毫秒\n  - seconds：秒\n  - minutes：分钟\n\n典型场景：API限流、等待异步操作、定时触发\n\n提示：延迟会阻塞当前分支，不影响其他并行分支；长时间等待建议使用消息队列。',

  'file-storage':
    '文件存储节点用于读写文件系统，支持读取、写入和追加操作。\n\n• 操作类型：\n  - read：读取文件内容\n  - write：写入文件（覆盖）\n  - append：追加内容到文件末尾\n• 文件名：文件的完整路径\n• 编码：utf8、ascii、base64\n\n典型场景：读取配置文件、写入日志、处理二进制文件\n\n提示：浏览器环境不支持文件系统操作，仅模拟执行；建议使用绝对路径。',

  'database-storage':
    '数据库节点用于执行数据库查询和操作，支持多种数据库类型。\n\n• 数据库类型：SQLite、MySQL、PostgreSQL、MongoDB\n• 查询语句：SQL语句或查询语法\n• 连接配置：数据库连接字符串\n\n典型场景：数据查询、数据写入、事务处理\n\n提示：浏览器环境仅模拟执行；生产环境需配置真实数据库连接；注意SQL注入风险。',

  'context-storage':
    '上下文存储节点用于在流程运行时存储和读取临时数据。\n\n• 操作类型：\n  - set：设置键值对\n  - get：获取值\n  - delete：删除键\n• 键名：存储的键名\n• 作用域：\n  - flow：流程级别，整个流程共享\n  - global：全局级别，所有流程共享\n  - node：节点级别，仅当前节点可用\n\n典型场景：跨节点数据传递、状态管理、缓存数据\n\n提示：flow作用域最常用；数据仅在流程运行期间有效。'
}

export function getNodeUsageGuide(nodeType: string): string {
  return nodeUsageGuides[nodeType] || '请配置节点参数以完成节点设置。'
}
