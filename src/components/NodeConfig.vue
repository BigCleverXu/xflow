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
  import { DataType } from '@/types/model/node'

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

  const dataTypeOptions = [
    { value: DataType.STRING, label: '字符串 (String)' },
    { value: DataType.NUMBER, label: '数字 (Number)' },
    { value: DataType.BOOLEAN, label: '布尔值 (Boolean)' },
    { value: DataType.OBJECT, label: '对象 (Object)' },
    { value: DataType.ARRAY, label: '数组 (Array)' },
    { value: DataType.ANY, label: '任意类型 (Any)' }
  ]

  interface PreviousNode {
    id: string
    text: string
    type: string
    outputDataType: DataType
  }

  const previousNodes = ref<PreviousNode[]>([])
  const selectedInputSource = ref<string>('')
  const outputDataType = ref<DataType>(DataType.ANY)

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
        outputDataType: node.properties?.outputDataType || DataType.ANY
      }))
  }

  const isTypeCompatible = (sourceType: DataType, targetType: DataType): boolean => {
    if (sourceType === DataType.ANY || targetType === DataType.ANY) return true
    return sourceType === targetType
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

  const getNodeConfigSchema = (nodeType: string) => {
    const schemas: Record<string, any[]> = {
      'start-node': [{ key: 'data', label: '初始数据', type: 'textarea' }],
      'end-node': [{ key: 'outputFormat', label: '输出格式', type: 'select', options: ['json', 'text'] }],
      'http-input': [
        { key: 'method', label: '请求方法', type: 'select', options: ['GET', 'POST', 'PUT', 'DELETE'] },
        { key: 'path', label: '路径', type: 'text' },
        { key: 'port', label: '端口', type: 'number' }
      ],
      'mqtt-input': [
        { key: 'broker', label: 'Broker', type: 'text' },
        { key: 'topic', label: '主题', type: 'text' },
        { key: 'qos', label: 'QoS', type: 'select', options: [0, 1, 2] }
      ],
      'inject-input': [
        { key: 'interval', label: '间隔(ms)', type: 'number' },
        { key: 'payload', label: '负载', type: 'textarea' }
      ],
      'http-request': [
        { key: 'method', label: '请求方法', type: 'select', options: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'] },
        { key: 'url', label: 'URL', type: 'text' },
        { key: 'headers', label: '请求头(JSON)', type: 'textarea' },
        { key: 'body', label: '请求体', type: 'textarea' },
        { key: 'timeout', label: '超时(ms)', type: 'number' }
      ],
      'mqtt-output': [
        { key: 'broker', label: 'Broker', type: 'text' },
        { key: 'topic', label: '主题', type: 'text' },
        { key: 'qos', label: 'QoS', type: 'select', options: [0, 1, 2] },
        { key: 'retain', label: '保留', type: 'boolean' }
      ],
      'debug-output': [
        { key: 'format', label: '格式', type: 'select', options: ['auto', 'json', 'string'] },
        { key: 'active', label: '激活', type: 'boolean' }
      ],
      'function-process': [
        { key: 'function', label: '函数代码', type: 'textarea' },
        { key: 'timeout', label: '超时(ms)', type: 'number' }
      ],
      'template-process': [
        { key: 'template', label: '模板', type: 'textarea' },
        { key: 'format', label: '格式', type: 'select', options: ['mustache', 'jsonata'] }
      ],
      'convert-process': [
        { key: 'operation', label: '操作', type: 'select', options: ['toString', 'toNumber', 'toBoolean', 'toJSON', 'parseJSON'] },
        { key: 'encoding', label: '编码', type: 'select', options: ['utf8', 'ascii', 'base64'] }
      ],
      'condition-logic': [
        { key: 'condition', label: '条件表达式', type: 'text' },
        { key: 'output', label: '输出类型', type: 'select', options: ['boolean', 'value'] }
      ],
      'switch-logic': [
        { key: 'property', label: '属性', type: 'text' },
        { key: 'cases', label: '案例', type: 'textarea' }
      ],
      'delay-logic': [
        { key: 'timeout', label: '延迟时间', type: 'number' },
        { key: 'units', label: '单位', type: 'select', options: ['milliseconds', 'seconds', 'minutes'] }
      ],
      'file-storage': [
        { key: 'operation', label: '操作', type: 'select', options: ['read', 'write', 'append'] },
        { key: 'filename', label: '文件名', type: 'text' },
        { key: 'encoding', label: '编码', type: 'select', options: ['utf8', 'ascii', 'base64'] }
      ],
      'database-storage': [
        { key: 'dbType', label: '数据库类型', type: 'select', options: ['sqlite', 'mysql', 'postgres'] },
        { key: 'query', label: '查询语句', type: 'textarea' },
        { key: 'connection', label: '连接', type: 'text' }
      ],
      'context-storage': [
        { key: 'operation', label: '操作', type: 'select', options: ['set', 'get', 'delete'] },
        { key: 'key', label: '键', type: 'text' },
        { key: 'scope', label: '作用域', type: 'select', options: ['flow', 'global', 'node'] }
      ]
    }

    return schemas[nodeType] || []
  }

  const configSchema = ref(getNodeConfigSchema(props.node?.type || ''))
  const nodeProperties = ref({ ...(props.node?.properties || {}) })

  const isStartNode = computed(() => props.node?.type === 'start-node')
  const isEndNode = computed(() => props.node?.type === 'end-node')
  const hasInputAnchor = computed(() => !isStartNode.value)
  const hasOutputAnchor = computed(() => !isEndNode.value)

  watch(
    () => props.node,
    newNode => {
      if (newNode) {
        configSchema.value = getNodeConfigSchema(newNode.type)
        nodeProperties.value = { ...(newNode.properties || {}) }
        outputDataType.value = newNode.properties?.outputDataType || DataType.ANY
        selectedInputSource.value = newNode.properties?.inputSource || ''
        previousNodes.value = getPreviousNodes()
        configError.value = null
        typeWarning.value = null
      }
    },
    { deep: true, immediate: true }
  )

  watch(selectedInputSource, () => {
    if (hasTypeMismatch.value) {
      const source = selectedSourceNode.value
      if (source) {
        typeWarning.value = `数据类型不匹配: 前置节点输出类型为 "${source.outputDataType}"，当前节点期望类型为 "${outputDataType.value}"`
      }
    } else {
      typeWarning.value = null
    }
  })

  watch(outputDataType, () => {
    if (hasTypeMismatch.value) {
      const source = selectedSourceNode.value
      if (source) {
        typeWarning.value = `数据类型不匹配: 前置节点输出类型为 "${source.outputDataType}"，当前节点期望类型为 "${outputDataType.value}"`
      }
    } else {
      typeWarning.value = null
    }
  })

  const validateConfig = () => {
    configError.value = null

    for (const field of configSchema.value) {
      if (nodeProperties.value[field.key] === undefined || nodeProperties.value[field.key] === null || nodeProperties.value[field.key] === '') {
        configError.value = `请填写必填字段: ${field.label}`
        return false
      }
    }

    return true
  }

  const saveConfig = () => {
    if (!validateConfig()) {
      return
    }

    try {
      if (props.lf && props.node) {
        const updatedProperties = {
          ...nodeProperties.value,
          outputDataType: outputDataType.value,
          inputSource: selectedInputSource.value
        }

        props.lf.setProperties(props.node.id, updatedProperties)

        emit('update', { ...props.node, properties: updatedProperties })
        emit('close')
      }
    } catch (error) {
      configError.value = `保存配置失败: ${error}`
    }
  }

  const cancelConfig = () => {
    emit('close')
  }

  const getDataTypeLabel = (type: DataType): string => {
    const option = dataTypeOptions.find(o => o.value === type)
    return option?.label || type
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
  <Sheet :open="open" @update:open="handleOpenChange">
    <SheetContent side="right" class="w-full sm:max-w-md p-0 flex flex-col">
      <SheetHeader class="p-4 border-b border-gray-200 bg-gray-50 flex-shrink-0">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-3">
            <div
              class="w-3 h-3 rounded-full"
              :style="{
                backgroundColor: node?.type?.includes('input') ? '#52c41a' : node?.type?.includes('output') ? '#722ed1' : node?.type?.includes('process') ? '#1890ff' : node?.type?.includes('logic') ? '#fa8c16' : '#ff4d4f'
              }"
            ></div>
            <SheetTitle class="text-sm">{{ node?.text || '节点' }}</SheetTitle>
            <span class="text-xs text-gray-500">({{ node?.type }})</span>
          </div>
          <SheetClose as-child>
            <button class="p-2 rounded-md hover:bg-gray-100 transition-colors" aria-label="关闭">
              <X class="h-4 w-4 text-gray-500" />
            </button>
          </SheetClose>
        </div>
      </SheetHeader>

      <div class="flex-1 overflow-y-auto p-4">
        <Alert v-if="configError" variant="destructive" class="mb-4">
          <AlertTitle>配置错误</AlertTitle>
          <AlertDescription>{{ configError }}</AlertDescription>
        </Alert>

        <div v-if="typeWarning" class="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg flex items-start gap-2">
          <AlertTriangle class="h-4 w-4 text-yellow-600 mt-0.5 flex-shrink-0" />
          <span class="text-sm text-yellow-800">{{ typeWarning }}</span>
        </div>

        <div class="space-y-4">
          <div v-if="hasInputAnchor" class="space-y-2">
            <Label>输入数据来源</Label>
            <Select v-model="selectedInputSource">
              <SelectTrigger class="text-sm">
                <SelectValue placeholder="选择前置节点" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-if="previousNodes.length === 0" disabled value="__no_nodes__"> 无已连接的前置节点 </SelectItem>
                <SelectItem v-for="prevNode in previousNodes" :key="prevNode.id" :value="prevNode.id">
                  <div class="flex items-center gap-2">
                    <span>{{ prevNode.text }}</span>
                    <span class="text-xs text-gray-500">({{ prevNode.type }})</span>
                    <span class="text-xs px-1.5 py-0.5 rounded bg-blue-100 text-blue-700">{{ prevNode.outputDataType }}</span>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
            <p v-if="previousNodes.length === 0" class="text-xs text-gray-500">请先连接前置节点，然后选择输入数据来源</p>
            <div v-if="selectedSourceNode" class="text-xs text-gray-600 p-2 bg-gray-50 rounded">
              <span class="font-medium">数据类型: </span>
              <span class="text-blue-600">{{ getDataTypeLabel(selectedSourceNode.outputDataType) }}</span>
            </div>
          </div>

          <div v-if="hasOutputAnchor" class="space-y-2">
            <Label>输出数据类型 <span class="text-red-500">*</span></Label>
            <Select v-model="outputDataType">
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

          <div class="border-t pt-4 mt-4">
            <h4 class="text-sm font-medium text-gray-700 mb-3">节点配置</h4>
            <div class="space-y-4">
              <div v-for="(field, index) in configSchema" :key="index" class="space-y-2">
                <Label :for="field.key">{{ field.label }}</Label>

                <Input v-if="field.type === 'text'" :id="field.key" v-model="nodeProperties[field.key]" class="text-sm" />

                <Input v-else-if="field.type === 'number'" :id="field.key" type="number" v-model.number="nodeProperties[field.key]" class="text-sm" />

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

                <Select v-else-if="field.type === 'select'" v-model="nodeProperties[field.key]">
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
                  <Label :for="field.key" class="text-sm font-normal">{{ field.label }}</Label>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="flex gap-2 p-4 border-t border-gray-200 bg-gray-50 flex-shrink-0">
        <Button variant="default" size="sm" @click="saveConfig" class="text-sm flex-1"> 保存 </Button>
        <Button variant="outline" size="sm" @click="cancelConfig" class="text-sm flex-1"> 取消 </Button>
      </div>
    </SheetContent>
  </Sheet>
</template>
