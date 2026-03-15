import { HTTP_METHODS } from './httpConfig'
import { DataType } from '@/types/model/node'

export interface ConfigField {
  key: string
  label: string
  type:
    | 'text'
    | 'number'
    | 'textarea'
    | 'select'
    | 'boolean'
    | 'url-with-selector'
    | 'body-params-editor'
    | 'header-params-editor'
    | 'auth-params-editor'
    | 'retry-count'
    | 'value-source-selector'
    | 'output-type-editor'
  options?: any[]
  required?: boolean
  allowedDataTypes?: DataType[]
}

type NodeConfigSchema = ConfigField[]

const nodeConfigSchemas: Record<string, NodeConfigSchema> = {
  'start-node': [],
  'end-node': [
    {
      key: 'outputFormat',
      label: '输出格式',
      type: 'select',
      options: ['json', 'text'],
      required: false,
    },
  ],
  'http-node': [
    {
      key: 'method',
      label: '请求方法',
      type: 'select',
      options: [...HTTP_METHODS],
      required: false,
    },
    { key: 'url', label: 'URL', type: 'url-with-selector', required: false },
    { key: 'timeout', label: '超时(ms)', type: 'number', required: false },
    { key: 'retry', label: '重试次数', type: 'retry-count', required: false },
  ],
  'condition-node': [
    { key: 'condition', label: '条件表达式', type: 'text', required: false },
    {
      key: 'output',
      label: '输出类型',
      type: 'select',
      options: ['boolean', 'value'],
      required: false,
    },
  ],
  'switch-node': [],
  'delay-node': [
    { key: 'timeout', label: '延迟时间', type: 'number', required: false },
    {
      key: 'units',
      label: '单位',
      type: 'select',
      options: ['milliseconds', 'seconds', 'minutes'],
      required: false,
    },
  ],
  'serialize-node': [
    {
      key: 'inputValue',
      label: '输入数据',
      type: 'value-source-selector',
      required: false,
    },
  ],
  'deserialize-node': [
    {
      key: 'inputValue',
      label: '输入数据',
      type: 'value-source-selector',
      required: false,
      allowedDataTypes: [DataType.STRING],
    },
    {
      key: 'outputTypeConfig',
      label: '输出类型',
      type: 'output-type-editor',
      required: false,
    },
  ],
}

export function getNodeConfigSchema(nodeType: string): NodeConfigSchema {
  return nodeConfigSchemas[nodeType] || []
}
