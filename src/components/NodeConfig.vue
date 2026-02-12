<script setup lang="ts">
  import { ref, watch } from 'vue'
  import { Button } from '@/components/ui/button'
  import { Input } from '@/components/ui/input'
  import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
  import { Textarea } from '@/components/ui/textarea'
  import { Switch } from '@/components/ui/switch'
  import { Label } from '@/components/ui/label'
  import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
  import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
  import { ChevronDown, ChevronUp, X } from 'lucide-vue-next'

  interface NodeConfigProps {
    node: any
    lf: any
  }

  const props = defineProps<NodeConfigProps>()
  const emit = defineEmits<{
    close: []
    update: [node: any]
  }>()

  const isExpanded = ref(true)
  const configError = ref<string | null>(null)

  const getNodeConfigSchema = (nodeType: string) => {
    const schemas: Record<string, any[]> = {
      // 基础输入节点
      input: [{ key: 'data', label: '输入数据', type: 'textarea' }],
      // 基础处理节点
      process: [
        { key: 'data', label: '处理数据', type: 'textarea' },
        { key: 'operation', label: '操作类型', type: 'select', options: ['identity', 'uppercase', 'lowercase', 'reverse', 'length'] }
      ],
      // 基础输出节点
      output: [{ key: 'data', label: '输出数据', type: 'textarea' }],
      // 基础条件节点
      condition: [
        { key: 'condition', label: '条件表达式', type: 'text' },
        { key: 'data', label: '条件数据', type: 'textarea' }
      ],
      // HTTP输入节点
      'http-input': [
        { key: 'method', label: '请求方法', type: 'select', options: ['GET', 'POST', 'PUT', 'DELETE'] },
        { key: 'path', label: '路径', type: 'text' },
        { key: 'port', label: '端口', type: 'number' }
      ],
      // MQTT订阅节点
      'mqtt-input': [
        { key: 'broker', label: ' broker', type: 'text' },
        { key: 'topic', label: '主题', type: 'text' },
        { key: 'qos', label: 'QoS', type: 'select', options: [0, 1, 2] }
      ],
      // 定时器输入节点
      'inject-input': [
        { key: 'interval', label: '间隔(ms)', type: 'number' },
        { key: 'payload', label: '负载', type: 'textarea' }
      ],
      // HTTP请求节点
      'http-request': [
        { key: 'method', label: '请求方法', type: 'select', options: ['GET', 'POST', 'PUT', 'DELETE'] },
        { key: 'url', label: 'URL', type: 'text' },
        { key: 'headers', label: '头部', type: 'textarea' },
        { key: 'timeout', label: '超时(ms)', type: 'number' }
      ],
      // MQTT发布节点
      'mqtt-output': [
        { key: 'broker', label: 'Broker', type: 'text' },
        { key: 'topic', label: '主题', type: 'text' },
        { key: 'qos', label: 'QoS', type: 'select', options: [0, 1, 2] },
        { key: 'retain', label: '保留', type: 'boolean' }
      ],
      // 调试输出节点
      'debug-output': [
        { key: 'format', label: '格式', type: 'select', options: ['auto', 'json', 'text'] },
        { key: 'active', label: '激活', type: 'boolean' }
      ],
      // 函数处理节点
      'function-process': [
        { key: 'function', label: '函数代码', type: 'textarea' },
        { key: 'timeout', label: '超时(ms)', type: 'number' }
      ],
      // 模板处理节点
      'template-process': [
        { key: 'template', label: '模板', type: 'textarea' },
        { key: 'format', label: '格式', type: 'select', options: ['mustache', 'jsonata'] }
      ],
      // 转换处理节点
      'convert-process': [
        { key: 'operation', label: '操作', type: 'select', options: ['toString', 'toNumber', 'toBoolean', 'toJSON'] },
        { key: 'encoding', label: '编码', type: 'select', options: ['utf8', 'ascii', 'base64'] }
      ],
      // 条件判断节点
      'condition-logic': [
        { key: 'condition', label: '条件表达式', type: 'text' },
        { key: 'output', label: '输出类型', type: 'select', options: ['boolean', 'value'] }
      ],
      // 开关节点
      'switch-logic': [
        { key: 'property', label: '属性', type: 'text' },
        { key: 'cases', label: '案例', type: 'textarea' }
      ],
      // 延迟节点
      'delay-logic': [
        { key: 'timeout', label: '延迟时间', type: 'number' },
        { key: 'units', label: '单位', type: 'select', options: ['milliseconds', 'seconds', 'minutes'] }
      ],
      // 文件操作节点
      'file-storage': [
        { key: 'operation', label: '操作', type: 'select', options: ['read', 'write', 'append'] },
        { key: 'filename', label: '文件名', type: 'text' },
        { key: 'encoding', label: '编码', type: 'select', options: ['utf8', 'ascii', 'base64'] }
      ],
      // 数据库节点
      'database-storage': [
        { key: 'dbType', label: '数据库类型', type: 'select', options: ['sqlite', 'mysql', 'postgres'] },
        { key: 'query', label: '查询语句', type: 'textarea' },
        { key: 'connection', label: '连接', type: 'text' }
      ],
      // 上下文存储节点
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

  watch(
    () => props.node,
    newNode => {
      if (newNode) {
        configSchema.value = getNodeConfigSchema(newNode.type)
        nodeProperties.value = { ...(newNode.properties || {}) }
        configError.value = null
      }
    },
    { deep: true }
  )

  const validateConfig = () => {
    configError.value = null

    // 简单验证逻辑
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
        // 更新节点属性
        props.lf.setProperties(props.node.id, nodeProperties.value)

        emit('update', { ...props.node, properties: nodeProperties.value })
        emit('close')
      }
    } catch (error) {
      configError.value = `保存配置失败: ${error}`
    }
  }

  const cancelConfig = () => {
    emit('close')
  }

  const toggleExpanded = () => {
    isExpanded.value = !isExpanded.value
  }
</script>

<template>
  <div v-if="node" class="w-full bg-white border rounded-lg shadow-sm">
    <!-- 节点配置头部 -->
    <div class="flex items-center justify-between p-4 border-b cursor-pointer" @click="toggleExpanded">
      <div class="flex items-center gap-3">
        <div class="w-3 h-3 rounded-full" :style="{ backgroundColor: node.type.includes('input') ? '#52c41a' : node.type.includes('output') ? '#722ed1' : node.type.includes('process') ? '#1890ff' : node.type.includes('logic') ? '#fa8c16' : '#ff4d4f' }"></div>
        <h3 class="font-medium text-sm text-gray-800 m-0">{{ node.text || '节点' }}</h3>
        <span class="text-xs text-gray-500">({{ node.type }})</span>
      </div>
      <div class="flex items-center gap-2">
        <button class="text-gray-400 hover:text-gray-600 transition-colors" @click.stop="emit('close')" title="关闭">
          <X class="h-4 w-4" />
        </button>
        <button class="text-gray-400 hover:text-gray-600 transition-colors">
          <component :is="isExpanded ? ChevronUp : ChevronDown" class="h-4 w-4" />
        </button>
      </div>
    </div>

    <!-- 节点配置内容 -->
    <div v-if="isExpanded" class="p-4">
      <!-- 错误提示 -->
      <Alert v-if="configError" variant="destructive" class="mb-4">
        <AlertTitle>配置错误</AlertTitle>
        <AlertDescription>{{ configError }}</AlertDescription>
      </Alert>

      <!-- 配置表单 -->
      <div class="space-y-4">
        <div v-for="(field, index) in configSchema" :key="index" class="space-y-2">
          <Label :for="field.key">{{ field.label }}</Label>

          <!-- 文本输入 -->
          <Input v-if="field.type === 'text'" :id="field.key" v-model="nodeProperties[field.key]" class="text-sm" />

          <!-- 数字输入 -->
          <Input v-else-if="field.type === 'number'" :id="field.key" type="number" v-model.number="nodeProperties[field.key]" class="text-sm" />

          <!-- 文本域 -->
          <Textarea v-else-if="field.type === 'textarea'" :id="field.key" v-model="nodeProperties[field.key]" class="text-sm min-h-[100px]" />

          <!-- 选择器 -->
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

          <!-- 开关 -->
          <div v-else-if="field.type === 'boolean'" class="flex items-center gap-2">
            <Switch :id="field.key" v-model="nodeProperties[field.key]" />
            <Label :for="field.key" class="text-sm font-normal">{{ field.label }}</Label>
          </div>
        </div>
      </div>

      <!-- 操作按钮 -->
      <div class="flex gap-2 mt-6">
        <Button variant="default" size="sm" @click="saveConfig" class="text-sm"> 保存 </Button>
        <Button variant="outline" size="sm" @click="cancelConfig" class="text-sm"> 取消 </Button>
      </div>
    </div>
  </div>
  <div v-else class="w-full p-8 text-center text-gray-500">
    <p>请选择一个节点进行配置</p>
  </div>
</template>
