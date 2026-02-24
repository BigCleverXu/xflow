<script setup lang="ts">
  import { ref, watch, computed } from 'vue'
  import { Button } from '@/components/ui/button'
  import { Input } from '@/components/ui/input'
  import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
  import { Switch } from '@/components/ui/switch'
  import { Label } from '@/components/ui/label'
  import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
  import { Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
  import { MonacoEditor, type SupportedLanguage } from '@/components/ui/monaco-editor'
  import { AlertTriangle, X, HelpCircle } from 'lucide-vue-next'
  import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
  import { DataType, type InputVariable, type OutputProperty, type ConditionRule, type SwitchRuleItem } from '@/types/model/node'
  import { toast } from 'vue-sonner'
  import InputVariablesEditor from '@/components/InputVariablesEditor.vue'
  import OutputPropertiesEditor from '@/components/OutputPropertiesEditor.vue'
  import InputFieldSelector from '@/components/InputFieldSelector.vue'
  import ConditionRuleEditor from '@/components/ConditionRuleEditor.vue'
  import SwitchRuleEditor from '@/components/SwitchRuleEditor.vue'
  import HeadersEditor from '@/components/HeadersEditor.vue'
  import { isTypeCompatible, getDataTypeLabel as getTypeLabel } from '@/utils/typeUtils'

  interface NodeConfigProps {
    node: any
    lf: any
    open: boolean
  }

  const props = defineProps<NodeConfigProps>()
  const emit = defineEmits<{
    close: []
    update: [node: any]
  }>()

  const configError = ref<string | null>(null)
  const typeWarning = ref<string | null>(null)
  const isLoading = ref(false)

  const dataTypeOptions = [
    { value: DataType.STRING, label: '字符串 (String)' },
    { value: DataType.NUMBER, label: '数字 (Number)' },
    { value: DataType.BOOLEAN, label: '布尔值 (Boolean)' },
    { value: DataType.OBJECT, label: '对象 (Object)' },
    { value: DataType.ARRAY, label: '数组 (Array)' },
    { value: DataType.FILE, label: '文件 (File)' },
    { value: DataType.ANY, label: '任意类型 (Any)' }
  ]

  interface PreviousNode {
    id: string
    text: string
    type: string
    outputDataType: DataType
    outputProperties?: OutputProperty[]
  }

  const previousNodes = ref<PreviousNode[]>([])
  const selectedInputSource = ref<string>('')
  const outputDataType = ref<DataType>(DataType.ANY)
  const nodeName = ref<string>('')
  const inputVariables = ref<InputVariable[]>([])
  const outputProperties = ref<OutputProperty[]>([])
  const nodeInputVariables = ref<InputVariable[]>([])
  const conditionRules = ref<ConditionRule[]>([])
  const switchRules = ref<SwitchRuleItem[]>([])

  const getPreviousNodes = (): PreviousNode[] => {
    if (!props.lf || !props.node) return []

    const graphData = props.lf.getGraphData() as any
    const edges = graphData.edges || []
    const nodes = graphData.nodes || []

    const previousNodeIds = edges.filter((edge: any) => edge.targetNodeId === props.node.id).map((edge: any) => edge.sourceNodeId)

    return nodes
      .filter((node: any) => previousNodeIds.includes(node.id))
      .map((node: any) => ({
        id: node.id,
        text: typeof node.text === 'string' ? node.text : node.text?.value || node.type,
        type: node.type,
        outputDataType: node.properties?.outputDataType || DataType.ANY,
        outputProperties: node.properties?.outputProperties || []
      }))
  }

  const selectedSourceNode = computed(() => {
    return previousNodes.value.find(n => n.id === selectedInputSource.value)
  })

  const hasTypeMismatch = computed(() => {
    if (!selectedSourceNode.value) return false
    const sourceType = selectedSourceNode.value.outputDataType
    const targetType = outputDataType.value
    return !isTypeCompatible(sourceType, targetType)
  })

  const isOutputObject = computed(() => outputDataType.value === DataType.OBJECT)

  interface ConfigField {
    key: string
    label: string
    type: 'text' | 'number' | 'textarea' | 'select' | 'boolean'
    options?: any[]
    required?: boolean
  }

  const getNodeConfigSchema = (nodeType: string): ConfigField[] => {
    const schemas: Record<string, ConfigField[]> = {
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

    return schemas[nodeType] || []
  }

  const configSchema = ref(getNodeConfigSchema(props.node?.type || ''))
  const nodeProperties = ref({ ...(props.node?.properties || {}) })

  const isStartNode = computed(() => props.node?.type === 'start-node')
  const isEndNode = computed(() => props.node?.type === 'end-node')
  const isConditionNode = computed(() => props.node?.type === 'condition-logic')
  const isSwitchNode = computed(() => props.node?.type === 'switch-logic')
  const isHttpRequestNode = computed(() => props.node?.type === 'http-request')
  const isHttpInputNode = computed(() => props.node?.type === 'http-input')
  const hasInputAnchor = computed(() => !isStartNode.value)
  const hasOutputAnchor = computed(() => !isEndNode.value && !isStartNode.value)

  watch(
    () => props.node,
    newNode => {
      if (newNode) {
        configSchema.value = getNodeConfigSchema(newNode.type)
        nodeProperties.value = { ...(newNode.properties || {}) }
        outputDataType.value = newNode.properties?.outputDataType || DataType.ANY
        selectedInputSource.value = newNode.properties?.inputSource || ''
        previousNodes.value = getPreviousNodes()
        nodeName.value = getNodeText(newNode)
        configError.value = null
        typeWarning.value = null
        inputVariables.value = newNode.properties?.inputVariables || []
        outputProperties.value = newNode.properties?.outputProperties || []
        nodeInputVariables.value = newNode.properties?.nodeInputVariables || []
        conditionRules.value = newNode.properties?.conditionRules || []
        switchRules.value = newNode.properties?.switchRules || []
      }
    },
    { deep: true, immediate: true }
  )

  watch(selectedInputSource, () => {
    updateTypeWarning()
  })

  watch(outputDataType, () => {
    updateTypeWarning()
  })

  // 实时验证节点名称
  watch(nodeName, () => {
    validateNodeName()
  })

  // 实时验证节点属性
  watch(
    nodeProperties,
    () => {
      validateNodeProperties()
    },
    { deep: true }
  )

  const updateTypeWarning = () => {
    if (hasTypeMismatch.value) {
      const source = selectedSourceNode.value
      if (source) {
        typeWarning.value = `数据类型不匹配: 前置节点输出类型为 "${getTypeLabel(source.outputDataType)}"，当前节点期望类型为 "${getTypeLabel(outputDataType.value)}"`
      }
    } else {
      typeWarning.value = null
    }
  }

  // 实时验证状态
  const validationErrors = ref<Record<string, string>>({})

  // 实时验证单个字段
  const validateField = (fieldName: string, value: any, isRequired: boolean = false) => {
    if (isRequired && (value === undefined || value === null || value === '')) {
      return '此字段为必填项'
    }
    return ''
  }

  // 实时验证节点名称
  const validateNodeName = () => {
    if (!nodeName.value || nodeName.value.trim() === '') {
      validationErrors.value.nodeName = '请填写节点名称'
    } else {
      delete validationErrors.value.nodeName
    }
  }

  // 实时验证节点属性
  const validateNodeProperties = () => {
    configSchema.value.forEach(field => {
      if (field.required) {
        const error = validateField(field.key, nodeProperties.value[field.key], true)
        if (error) {
          validationErrors.value[field.key] = error
        } else {
          delete validationErrors.value[field.key]
        }
      }
    })
  }

  // 整体验证函数
  const validateConfig = () => {
    configError.value = null
    validationErrors.value = {}

    // 验证节点名称
    if (!nodeName.value || nodeName.value.trim() === '') {
      configError.value = '请填写节点名称'
      toast.error('配置验证失败', { description: '请填写节点名称' })
      return false
    }

    // 验证必填字段
    for (const field of configSchema.value) {
      if (field.required === true) {
        const value = nodeProperties.value[field.key]
        if (value === undefined || value === null || value === '') {
          configError.value = `请填写必填字段: ${field.label}`
          toast.error('配置验证失败', { description: `请填写必填字段: ${field.label}` })
          return false
        }
      }
    }

    return true
  }

  const saveConfig = async () => {
    if (!validateConfig()) {
      return
    }

    try {
      isLoading.value = true
      configError.value = null

      if (props.lf && props.node) {
        const updatedProperties = {
          ...nodeProperties.value,
          outputDataType: outputDataType.value,
          inputSource: selectedInputSource.value,
          inputVariables: inputVariables.value,
          outputProperties: outputProperties.value,
          nodeInputVariables: nodeInputVariables.value,
          conditionRules: conditionRules.value,
          switchRules: switchRules.value
        }

        const updatedNode = {
          ...props.node,
          text: {
            ...props.node.text,
            value: nodeName.value.trim()
          },
          properties: updatedProperties
        }

        await new Promise(resolve => setTimeout(resolve, 300))

        if (isSwitchNode.value) {
          const oldAnchors = getSwitchNodeAnchors()
          props.lf.updateText(props.node.id, nodeName.value.trim())
          props.lf.setProperties(props.node.id, {
            ...updatedProperties,
            _forceUpdate: Date.now()
          })
          handleSwitchNodeAnchorChanges(oldAnchors)
        } else {
          props.lf.updateText(props.node.id, nodeName.value.trim())
          props.lf.setProperties(props.node.id, updatedProperties)
        }

        emit('update', updatedNode)
        toast.success('配置已保存', {
          description: `节点 ${nodeName.value.trim()} 配置已成功保存`,
          duration: 2000
        })
        emit('close')
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error)
      configError.value = `保存配置失败: ${errorMessage}`
      toast.error('保存配置失败', {
        description: errorMessage,
        duration: 3000
      })
    } finally {
      isLoading.value = false
    }
  }

  const getSwitchNodeAnchors = (): string[] => {
    if (!props.lf || !props.node) return []
    const nodeModel = props.lf.getNodeModelById(props.node.id)
    if (!nodeModel) return []
    const anchors = nodeModel.anchors || []
    return anchors.map((anchor: any) => anchor.id)
  }

  const handleSwitchNodeAnchorChanges = (oldAnchors: string[]) => {
    if (!props.lf || !props.node) return

    const nodeModel = props.lf.getNodeModelById(props.node.id)
    if (!nodeModel) return

    const newAnchors = (nodeModel.anchors || []).map((anchor: any) => anchor.id)
    const removedAnchors = oldAnchors.filter((id: string) => !newAnchors.includes(id))

    if (removedAnchors.length > 0) {
      const outgoingEdges = props.lf.getNodeOutgoingEdge(props.node.id) || []
      for (const edge of outgoingEdges) {
        if (edge.sourceAnchorId && removedAnchors.includes(edge.sourceAnchorId)) {
          props.lf.deleteEdge(edge.id)
        }
      }
    }
  }

  const cancelConfig = () => {
    emit('close')
  }

  const getDataTypeLabel = (type: DataType): string => {
    return getTypeLabel(type)
  }

  const getNodeText = (node: any): string => {
    if (!node) return '节点'
    const text = node.text
    if (typeof text === 'string') {
      return text
    } else if (text && typeof text === 'object' && 'value' in text) {
      return text.value
    }
    return '节点'
  }

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) {
      emit('close')
    }
  }

  const handleInteractOutside = (event: any) => {
    const target = event.target as HTMLElement
    if (target) {
      const isLogicFlowElement = target.closest('.lf-container, .lf-canvas, .lf-node, .lf-graph')
      if (isLogicFlowElement) {
        event.preventDefault()
        return
      }
    }
  }

  const getEditorLanguage = (fieldKey: string): SupportedLanguage => {
    const keyToLanguage: Record<string, SupportedLanguage> = {
      function: 'javascript',
      headers: 'json',
      body: 'json',
      data: 'json',
      query: 'sql',
      template: 'mustache',
      cases: 'json',
      payload: 'json'
    }
    return keyToLanguage[fieldKey] || 'plaintext'
  }

  const getNodeUsageGuide = (nodeType: string): string => {
    const guides: Record<string, string> = {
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

    return guides[nodeType] || '请配置节点参数以完成节点设置。'
  }
</script>

<template>
  <Sheet :open="open" :modal="false" @update:open="handleOpenChange">
    <SheetContent side="right" class="w-full sm:max-w-lg md:max-w-xl p-0 flex flex-col overflow-hidden" @interact-outside="handleInteractOutside">
      <!-- 头部区域 -->
      <SheetHeader class="p-4 border-b border-gray-200 bg-white flex-shrink-0 shadow-sm">
        <div class="flex items-center justify-between w-full">
          <div class="flex items-center gap-3">
            <div
              class="w-4 h-4 rounded-full flex items-center justify-center"
              :style="{
                backgroundColor: node?.type?.includes('input') ? '#52c41a' : node?.type?.includes('output') ? '#722ed1' : node?.type?.includes('process') ? '#1890ff' : node?.type?.includes('logic') ? '#fa8c16' : '#ff4d4f'
              }"
            >
              <div class="w-1.5 h-1.5 rounded-full bg-white"></div>
            </div>
            <div class="flex items-center gap-2">
              <SheetTitle class="text-sm font-medium">{{ getNodeText(node) }}</SheetTitle>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger as-child>
                    <button class="p-0.5 rounded-full hover:bg-gray-100 transition-colors">
                      <HelpCircle class="h-3.5 w-3.5 text-gray-400 hover:text-gray-600" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom" align="start" :side-offset="8" class="max-w-sm p-3 bg-white border border-gray-200 shadow-lg">
                    <div class="text-xs text-gray-600 leading-relaxed whitespace-pre-line max-h-64 overflow-y-auto">
                      {{ getNodeUsageGuide(node?.type) }}
                    </div>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
            <p class="text-xs text-gray-500">({{ node?.type }})</p>
          </div>
          <SheetClose as-child>
            <button class="p-2 rounded-md hover:bg-gray-100 transition-colors duration-200" aria-label="关闭">
              <X class="h-4 w-4 text-gray-500" />
            </button>
          </SheetClose>
        </div>
      </SheetHeader>

      <!-- 主要内容区域 -->
      <div class="flex-1 overflow-y-auto p-4 md:p-6 bg-gray-50">
        <!-- 错误提示 -->
        <Alert v-if="configError" variant="destructive" class="mb-4 animate-fade-in">
          <AlertTitle class="text-sm font-medium">配置错误</AlertTitle>
          <AlertDescription class="text-sm">{{ configError }}</AlertDescription>
        </Alert>

        <!-- 类型警告 -->
        <div v-if="typeWarning" class="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg flex items-start gap-2 animate-fade-in">
          <AlertTriangle class="h-4 w-4 text-yellow-600 mt-0.5 flex-shrink-0" />
          <span class="text-sm text-yellow-800">{{ typeWarning }}</span>
        </div>

        <!-- 配置表单 -->
        <div class="space-y-6">
          <!-- 节点名称 -->
          <div class="space-y-2 bg-white p-4 rounded-lg shadow-sm border border-gray-100 transition-all duration-200 hover:shadow-md">
            <div class="flex items-center justify-between">
              <Label class="font-medium">节点名称 <span class="text-red-500">*</span></Label>
              <div v-if="validationErrors.nodeName" class="text-xs text-red-500">{{ validationErrors.nodeName }}</div>
            </div>
            <Input v-model="nodeName" class="text-sm transition-all duration-200" :class="{ 'ring-red-200 ring-offset-2 ring-1': validationErrors.nodeName }" placeholder="请输入节点名称" />
            <p class="text-xs text-gray-500">修改此节点在画布上显示的名称</p>
          </div>

          <!-- 输入字段选择器 -->
          <div v-if="hasInputAnchor && !isConditionNode" class="bg-white p-4 rounded-lg shadow-sm border border-gray-100 transition-all duration-200 hover:shadow-md">
            <h4 class="text-sm font-medium mb-3">输入字段</h4>
            <InputFieldSelector v-model="nodeInputVariables" :lf="lf" :node-id="node?.id" />
          </div>

          <!-- 输出配置 -->
          <div v-if="hasOutputAnchor && !isConditionNode" class="bg-white p-4 rounded-lg shadow-sm border border-gray-100 transition-all duration-200 hover:shadow-md">
            <h4 class="text-sm font-medium mb-3">输出配置</h4>
            <div class="space-y-4">
              <div class="space-y-2">
                <div class="flex items-center justify-between">
                  <Label>输出数据类型 <span class="text-red-500">*</span></Label>
                </div>
                <Select v-model="outputDataType" class="transition-all duration-200">
                  <SelectTrigger class="text-sm">
                    <SelectValue placeholder="选择输出数据类型" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem v-for="option in dataTypeOptions" :key="option.value" :value="option.value">
                      {{ option.label }}
                    </SelectItem>
                  </SelectContent>
                </Select>
                <p class="text-xs text-gray-500">定义此节点输出数据的类型，用于后续节点的类型匹配验证</p>
              </div>

              <!-- 输出属性编辑器 -->
              <div v-if="isOutputObject" class="mt-2">
                <OutputPropertiesEditor v-model="outputProperties" />
              </div>
            </div>
          </div>

          <!-- 输入变量编辑器 -->
          <div v-if="isStartNode" class="bg-white p-4 rounded-lg shadow-sm border border-gray-100 transition-all duration-200 hover:shadow-md">
            <InputVariablesEditor v-model="inputVariables" />
          </div>

          <!-- 条件规则编辑器 -->
          <div v-if="isConditionNode" class="bg-white p-4 rounded-lg shadow-sm border border-gray-100 transition-all duration-200 hover:shadow-md">
            <ConditionRuleEditor v-model="conditionRules" :lf="lf" :node-id="node?.id" />
          </div>

          <!-- 开关节点规则编辑器 -->
          <div v-if="isSwitchNode" class="bg-white p-4 rounded-lg shadow-sm border border-gray-100 transition-all duration-200 hover:shadow-md">
            <SwitchRuleEditor 
              v-model="switchRules"
              :lf="lf"
              :node-id="node?.id"
            />
          </div>

          <!-- 节点配置 -->
          <div v-if="!isConditionNode && !isSwitchNode && !isStartNode" class="bg-white p-4 rounded-lg shadow-sm border border-gray-100 transition-all duration-200 hover:shadow-md">
            <h4 class="text-sm font-medium mb-3">节点配置</h4>
            <div class="space-y-4">
              <div v-for="(field, index) in configSchema" :key="index" class="space-y-2 transition-all duration-200">
                <div class="flex items-center justify-between">
                  <Label :for="field.key" class="font-medium">
                    {{ field.label }}
                    <span v-if="field.required" class="text-red-500 ml-1">*</span>
                  </Label>
                  <div v-if="validationErrors[field.key]" class="text-xs text-red-500">{{ validationErrors[field.key] }}</div>
                </div>

                <Input v-if="field.type === 'text'" :id="field.key" v-model="nodeProperties[field.key]" class="text-sm transition-all duration-200" :class="{ 'ring-red-200 ring-offset-2 ring-1': validationErrors[field.key] }" />

                <Input v-else-if="field.type === 'number'" :id="field.key" type="number" v-model.number="nodeProperties[field.key]" class="text-sm transition-all duration-200" :class="{ 'ring-red-200 ring-offset-2 ring-1': validationErrors[field.key] }" />

                <MonacoEditor v-else-if="field.type === 'textarea'" :id="field.key" v-model="nodeProperties[field.key]" :field-key="field.key" :node-type="node?.type" :language="getEditorLanguage(field.key)" min-height="150px" max-height="400px" />

                <Select v-else-if="field.type === 'select'" v-model="nodeProperties[field.key]" class="transition-all duration-200" :class="{ 'ring-red-200 ring-offset-2 ring-1': validationErrors[field.key] }">
                  <SelectTrigger class="text-sm">
                    <SelectValue :placeholder="field.label" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem v-for="option in field.options" :key="option" :value="option">
                      {{ option }}
                    </SelectItem>
                  </SelectContent>
                </Select>

                <div v-else-if="field.type === 'boolean'" class="flex items-center gap-2">
                  <Switch :id="field.key" v-model="nodeProperties[field.key]" />
                  <Label :for="field.key" class="text-sm font-normal">
                    {{ field.label }}
                    <span v-if="field.required" class="text-red-500 ml-1">*</span>
                  </Label>
                </div>

                <!-- 验证错误信息 -->
                <div v-if="validationErrors[field.key]" class="text-xs text-red-500">
                  {{ validationErrors[field.key] }}
                </div>
              </div>
            </div>

            <!-- HTTP请求头编辑器 -->
            <div v-if="isHttpRequestNode" class="mt-4 pt-4 border-t border-gray-100">
              <HeadersEditor v-model="nodeProperties.headers" />
            </div>

            <!-- HTTP输入节点响应头编辑器 -->
            <div v-if="isHttpInputNode" class="mt-4 pt-4 border-t border-gray-100">
              <HeadersEditor v-model="nodeProperties.responseHeaders" />
            </div>
          </div>
        </div>
      </div>

      <!-- 底部操作区域 -->
      <div class="flex gap-2 p-4 border-t border-gray-200 bg-white flex-shrink-0 shadow-sm">
        <Button variant="default" size="sm" @click="saveConfig" :disabled="isLoading || Object.keys(validationErrors).length > 0" :loading="isLoading" class="text-sm flex-1 transition-all duration-200 hover:shadow-md">
          {{ isLoading ? '保存中...' : '保存' }}
        </Button>
        <Button variant="outline" size="sm" @click="cancelConfig" :disabled="isLoading" class="text-sm flex-1 transition-all duration-200 hover:shadow-md"> 取消 </Button>
      </div>
    </SheetContent>
  </Sheet>
</template>
