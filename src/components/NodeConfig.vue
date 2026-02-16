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
  import { AlertTriangle, X } from 'lucide-vue-next'
  import { DataType, type InputVariable, type OutputProperty, type ConditionRule } from '@/types/model/node'
  import { toast } from 'vue-sonner'
  import InputVariablesEditor from '@/components/InputVariablesEditor.vue'
  import OutputPropertiesEditor from '@/components/OutputPropertiesEditor.vue'
  import InputFieldSelector from '@/components/InputFieldSelector.vue'
  import ConditionRuleEditor from '@/components/ConditionRuleEditor.vue'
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
        { key: 'headers', label: '请求头(JSON)', type: 'textarea', required: false },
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
      'switch-logic': [
        { key: 'property', label: '属性', type: 'text', required: false },
        { key: 'cases', label: '案例', type: 'textarea', required: false }
      ],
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
  watch(nodeProperties, () => {
    validateNodeProperties()
  }, { deep: true })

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
          conditionRules: conditionRules.value
        }

        const updatedNode = {
          ...props.node,
          text: {
            ...props.node.text,
            value: nodeName.value.trim()
          },
          properties: updatedProperties
        }

        // 模拟保存延迟，提高用户体验
        await new Promise(resolve => setTimeout(resolve, 300))

        props.lf.updateText(props.node.id, nodeName.value.trim())
        props.lf.setProperties(props.node.id, updatedProperties)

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
</script>

<template>
  <Sheet :open="open" :modal="false" @update:open="handleOpenChange">
    <SheetContent side="right" class="w-full sm:max-w-lg md:max-w-xl p-0 flex flex-col overflow-hidden">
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
            <div>
              <SheetTitle class="text-sm font-medium">{{ getNodeText(node) }}</SheetTitle>
              <p class="text-xs text-gray-500">({{ node?.type }})</p>
            </div>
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
            <Input 
              v-model="nodeName" 
              class="text-sm transition-all duration-200"
              :class="{ 'ring-red-200 ring-offset-2 ring-1': validationErrors.nodeName }"
              placeholder="请输入节点名称" 
            />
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

          <!-- 节点配置 -->
          <div v-if="!isConditionNode" class="bg-white p-4 rounded-lg shadow-sm border border-gray-100 transition-all duration-200 hover:shadow-md">
            <h4 class="text-sm font-medium mb-3">节点配置</h4>
            <div class="space-y-4">
              <div 
                v-for="(field, index) in configSchema" 
                :key="index" 
                class="space-y-2 transition-all duration-200"
              >
                <div class="flex items-center justify-between">
                  <Label :for="field.key" class="font-medium">
                    {{ field.label }}
                    <span v-if="field.required" class="text-red-500 ml-1">*</span>
                  </Label>
                  <div v-if="validationErrors[field.key]" class="text-xs text-red-500">{{ validationErrors[field.key] }}</div>
                </div>

                <Input 
                  v-if="field.type === 'text'" 
                  :id="field.key" 
                  v-model="nodeProperties[field.key]" 
                  class="text-sm transition-all duration-200"
                  :class="{ 'ring-red-200 ring-offset-2 ring-1': validationErrors[field.key] }"
                />

                <Input 
                  v-else-if="field.type === 'number'" 
                  :id="field.key" 
                  type="number" 
                  v-model.number="nodeProperties[field.key]" 
                  class="text-sm transition-all duration-200"
                  :class="{ 'ring-red-200 ring-offset-2 ring-1': validationErrors[field.key] }"
                />

                <MonacoEditor 
                  v-else-if="field.type === 'textarea'" 
                  :id="field.key" 
                  v-model="nodeProperties[field.key]" 
                  :field-key="field.key" 
                  :node-type="node?.type" 
                  :language="getEditorLanguage(field.key)" 
                  min-height="150px" 
                  max-height="400px" 
                />

                <Select 
                  v-else-if="field.type === 'select'" 
                  v-model="nodeProperties[field.key]"
                  class="transition-all duration-200"
                  :class="{ 'ring-red-200 ring-offset-2 ring-1': validationErrors[field.key] }"
                >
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
          </div>
        </div>
      </div>

      <!-- 底部操作区域 -->
      <div class="flex gap-2 p-4 border-t border-gray-200 bg-white flex-shrink-0 shadow-sm">
        <Button 
          variant="default" 
          size="sm" 
          @click="saveConfig" 
          :disabled="isLoading || Object.keys(validationErrors).length > 0"
          :loading="isLoading"
          class="text-sm flex-1 transition-all duration-200 hover:shadow-md"
        >
          {{ isLoading ? '保存中...' : '保存' }}
        </Button>
        <Button 
          variant="outline" 
          size="sm" 
          @click="cancelConfig" 
          :disabled="isLoading"
          class="text-sm flex-1 transition-all duration-200 hover:shadow-md"
        >
          取消
        </Button>
      </div>
    </SheetContent>
  </Sheet>
</template>
