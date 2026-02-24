export interface ConfigField {
  key: string
  label: string
  type: 'text' | 'number' | 'textarea' | 'select' | 'boolean'
  options?: any[]
  required?: boolean
}

export type NodeConfigSchema = ConfigField[]

export const nodeConfigSchemas: Record<string, NodeConfigSchema> = {
  'start-node': [],
  'end-node': [{ key: 'outputFormat', label: '输出格式', type: 'select', options: ['json', 'text'], required: false }],
  'http-input': [
    { key: 'method', label: '请求方法', type: 'select', options: ['GET', 'POST', 'PUT', 'DELETE'], required: false },
    { key: 'path', label: '路径', type: 'text', required: false },
    { key: 'port', label: '端口', type: 'number', required: false }
  ],
  'mqtt-input': [
    { key: 'broker', label: 'Broker', type: 'text', required: false },
    { key: 'topic', label: '主题', type: 'text', required: false },
    { key: 'qos', label: 'QoS', type: 'select', options: [0, 1, 2], required: false }
  ],
  'inject-input': [
    { key: 'interval', label: '间隔(ms)', type: 'number', required: false },
    { key: 'payload', label: '负载', type: 'textarea', required: false }
  ],
  'http-request': [
    { key: 'method', label: '请求方法', type: 'select', options: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'], required: false },
    { key: 'url', label: 'URL', type: 'text', required: false },
    { key: 'body', label: '请求体', type: 'textarea', required: false },
    { key: 'timeout', label: '超时(ms)', type: 'number', required: false }
  ],
  'mqtt-output': [
    { key: 'broker', label: 'Broker', type: 'text', required: false },
    { key: 'topic', label: '主题', type: 'text', required: false },
    { key: 'qos', label: 'QoS', type: 'select', options: [0, 1, 2], required: false },
    { key: 'retain', label: '保留', type: 'boolean', required: false }
  ],
  'debug-output': [
    { key: 'format', label: '格式', type: 'select', options: ['auto', 'json', 'string'], required: false },
    { key: 'active', label: '激活', type: 'boolean', required: false }
  ],
  'function-process': [
    { key: 'function', label: '函数代码', type: 'textarea', required: false },
    { key: 'timeout', label: '超时(ms)', type: 'number', required: false }
  ],
  'template-process': [
    { key: 'template', label: '模板', type: 'textarea', required: false },
    { key: 'format', label: '格式', type: 'select', options: ['mustache', 'jsonata'], required: false }
  ],
  'convert-process': [
    { key: 'operation', label: '操作', type: 'select', options: ['toString', 'toNumber', 'toBoolean', 'toJSON', 'parseJSON'], required: false },
    { key: 'encoding', label: '编码', type: 'select', options: ['utf8', 'ascii', 'base64'], required: false }
  ],
  'condition-logic': [
    { key: 'condition', label: '条件表达式', type: 'text', required: false },
    { key: 'output', label: '输出类型', type: 'select', options: ['boolean', 'value'], required: false }
  ],
  'switch-logic': [],
  'delay-logic': [
    { key: 'timeout', label: '延迟时间', type: 'number', required: false },
    { key: 'units', label: '单位', type: 'select', options: ['milliseconds', 'seconds', 'minutes'], required: false }
  ],
  'file-storage': [
    { key: 'operation', label: '操作', type: 'select', options: ['read', 'write', 'append'], required: false },
    { key: 'filename', label: '文件名', type: 'text', required: false },
    { key: 'encoding', label: '编码', type: 'select', options: ['utf8', 'ascii', 'base64'], required: false }
  ],
  'database-storage': [
    { key: 'dbType', label: '数据库类型', type: 'select', options: ['sqlite', 'mysql', 'postgres'], required: false },
    { key: 'query', label: '查询语句', type: 'textarea', required: false },
    { key: 'connection', label: '连接', type: 'text', required: false }
  ],
  'context-storage': [
    { key: 'operation', label: '操作', type: 'select', options: ['set', 'get', 'delete'], required: false },
    { key: 'key', label: '键', type: 'text', required: false },
    { key: 'scope', label: '作用域', type: 'select', options: ['flow', 'global', 'node'], required: false }
  ]
}

export function getNodeConfigSchema(nodeType: string): NodeConfigSchema {
  return nodeConfigSchemas[nodeType] || []
}
