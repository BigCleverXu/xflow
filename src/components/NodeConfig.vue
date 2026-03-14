<script setup lang="ts">
import { ref, toRef, computed } from 'vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import {
  MonacoEditor,
  type SupportedLanguage,
} from '@/components/ui/monaco-editor'
import { AlertTriangle, X, HelpCircle } from 'lucide-vue-next'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import InputVariablesEditor from '@/components/InputVariablesEditor.vue'
import OutputVariablesEditor from '@/components/OutputVariablesEditor.vue'
import OutputPropertiesEditor from '@/components/OutputPropertiesEditor.vue'
import InputFieldSelector from '@/components/InputFieldSelector.vue'
import ConditionRuleEditor from '@/components/ConditionRuleEditor.vue'
import SwitchRuleEditor from '@/components/SwitchRuleEditor.vue'
import HttpParamsConfig from '@/components/HttpParamsConfig.vue'
import UrlFieldSelector from '@/components/UrlFieldSelector.vue'
import RetryCountField from '@/components/RetryCountField.vue'
import ValueSourceSelector from '@/components/ValueSourceSelector.vue'
import { DATA_TYPE_OPTIONS } from '@/config/nodeConstants'
import { getNodeUsageGuide } from '@/config/nodeUsageGuides'
import { useNodeConfig } from '@/composables/useNodeConfig'
import { useNodeValidation } from '@/composables/useNodeValidation'
import { getEditorLanguage, getNodeColorByType } from '@/utils/nodeUtils'

interface NodeConfigProps {
  node: any
  lf: any
  open: boolean
  disabled?: boolean
}

const props = withDefaults(defineProps<NodeConfigProps>(), {
  disabled: false,
})
const emit = defineEmits<{
  close: []
  update: [node: any]
  save: [node: any]
}>()

const nodeRef = toRef(props, 'node')
const lfRef = toRef(props, 'lf')

const {
  isLoading,
  nodeName,
  outputDataType,
  inputVariables,
  outputVariables,
  outputProperties,
  nodeInputVariables,
  conditionRules,
  switchRules,
  nodeProperties,
  configSchema,
  selectedSourceNode,
  isStartNode,
  isEndNode,
  isConditionNode,
  isSwitchNode,
  isDelayNode,
  isHttpRequestNode,
  isSerializeNode,
  hasInputAnchor,
  hasOutputAnchor,
  isOutputObject,
  saveConfig,
  hasDuplicateInputVariables,
  hasDuplicateOutputVariables,
  hasEmptyVariableNames,
  hasEmptyHttpParamKeys,
} = useNodeConfig({
  node: nodeRef,
  lf: lfRef,
})

const httpParamsConfigRef = ref<InstanceType<typeof HttpParamsConfig> | null>(
  null,
)

const hasDuplicateVariables = computed(() => {
  if (isStartNode.value) {
    return hasDuplicateInputVariables.value
  }
  if (isEndNode.value) {
    return hasDuplicateOutputVariables.value
  }
  return false
})

const httpParamsValidation = ref<{ valid: boolean; errors: string[] }>({
  valid: true,
  errors: [],
})

const { configError, typeWarning, validationErrors, validateConfig } =
  useNodeValidation({
    nodeName,
    nodeProperties,
    configSchema,
    selectedSourceNode,
    outputDataType,
  })

const hasValidationErrors = computed(() => {
  const hasErrors = Object.keys(validationErrors.value).length > 0
  return (
    isLoading.value ||
    hasErrors ||
    hasDuplicateVariables.value ||
    !httpParamsValidation.value.valid ||
    hasEmptyVariableNames.value ||
    hasEmptyHttpParamKeys.value
  )
})

const handleSaveConfig = () => {
  if (isHttpRequestNode.value && httpParamsConfigRef.value) {
    httpParamsValidation.value = httpParamsConfigRef.value.validate()
    if (!httpParamsValidation.value.valid) {
      return
    }
  }
  saveConfig(validateConfig, (updatedNode) => {
    emit('update', updatedNode)
    emit('save', updatedNode)
    emit('close')
  })
}

const cancelConfig = () => {
  emit('close')
}

const handleOpenChange = (isOpen: boolean) => {
  if (!isOpen) {
    emit('close')
  }
}

const handleInteractOutside = (event: any) => {
  const target = event.target as HTMLElement
  if (target) {
    const isLogicFlowElement = target.closest(
      '.lf-container, .lf-canvas, .lf-node, .lf-graph',
    )
    if (isLogicFlowElement) {
      event.preventDefault()
      return
    }

    const isPortalContent = target.closest(
      '[data-radix-popper-content-wrapper], [role="listbox"], [role="dialog"], [data-state="open"]',
    )
    if (isPortalContent) {
      event.preventDefault()
      return
    }
  }
}

const getEditorLanguageByKey = (fieldKey: string): SupportedLanguage => {
  return getEditorLanguage(fieldKey) as SupportedLanguage
}

const getNodeColor = () => {
  return getNodeColorByType(props.node?.type || '')
}
</script>

<template>
  <Sheet :open="open" :modal="false" @update:open="handleOpenChange">
    <SheetContent
      side="right"
      class="w-full sm:max-w-xl md:max-w-2xl lg:max-w-3xl p-0 flex flex-col overflow-hidden"
      @interact-outside="handleInteractOutside"
    >
      <!-- 头部区域 -->
      <SheetHeader
        class="p-4 border-b border-gray-200 bg-white flex-shrink-0 shadow-sm"
      >
        <div class="flex items-center justify-between w-full">
          <div class="flex items-center gap-3">
            <div
              class="w-4 h-4 rounded-full flex items-center justify-center"
              :style="{ backgroundColor: getNodeColor() }"
            >
              <div class="w-1.5 h-1.5 rounded-full bg-white"></div>
            </div>
            <div class="flex items-center gap-2">
              <SheetTitle class="text-sm font-medium">{{
                nodeName || '节点'
              }}</SheetTitle>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger as-child>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      class="p-0.5 rounded-full hover:bg-gray-100 transition-colors"
                    >
                      <HelpCircle
                        class="h-3.5 w-3.5 text-gray-400 hover:text-gray-600"
                      />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent
                    side="bottom"
                    align="start"
                    :side-offset="8"
                    class="max-w-sm p-3 bg-white border border-gray-200 shadow-lg"
                  >
                    <div
                      class="text-xs text-gray-600 leading-relaxed whitespace-pre-line overflow-y-auto"
                    >
                      {{ getNodeUsageGuide(node?.type) }}
                    </div>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
            <p class="text-xs text-gray-500">({{ node?.type }})</p>
          </div>
          <SheetClose as-child>
            <Button
              variant="ghost"
              size="icon"
              class="p-2 rounded-md hover:bg-gray-100 transition-colors duration-200"
              aria-label="关闭"
            >
              <X class="h-4 w-4 text-gray-500" />
            </Button>
          </SheetClose>
        </div>
      </SheetHeader>

      <!-- 主要内容区域 -->
      <div class="flex-1 overflow-y-auto p-4 md:p-6 bg-gray-50">
        <!-- 错误提示 -->
        <Alert
          v-if="configError"
          variant="destructive"
          class="mb-4 animate-fade-in"
        >
          <AlertTitle class="text-sm font-medium">配置错误</AlertTitle>
          <AlertDescription class="text-sm">{{ configError }}</AlertDescription>
        </Alert>

        <!-- 类型警告 -->
        <div
          v-if="typeWarning"
          class="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg flex items-start gap-2 animate-fade-in"
        >
          <AlertTriangle class="h-4 w-4 text-yellow-600 mt-0.5 flex-shrink-0" />
          <span class="text-sm text-yellow-800">{{ typeWarning }}</span>
        </div>

        <!-- 配置表单 -->
        <div class="space-y-6">
          <!-- 节点名称 -->
          <div
            class="space-y-2 bg-white p-4 rounded-lg shadow-sm border border-gray-100 transition-all duration-200 hover:shadow-md"
          >
            <div class="flex items-center justify-between">
              <Label class="font-medium"
                >节点名称 <span class="text-red-500">*</span></Label
              >
              <div
                v-if="validationErrors.nodeName"
                class="text-xs text-red-500"
              >
                {{ validationErrors.nodeName }}
              </div>
            </div>
            <Input
              v-model="nodeName"
              class="text-sm transition-all duration-200"
              :class="{
                'ring-red-200 ring-offset-2 ring-1': validationErrors.nodeName,
              }"
              placeholder="请输入节点名称"
              :disabled="disabled"
            />
            <p class="text-xs text-gray-500">修改此节点在画布上显示的名称</p>
          </div>

          <!-- 输入字段选择器 -->
          <div
            v-if="
              hasInputAnchor &&
              !isConditionNode &&
              !isSwitchNode &&
              !isDelayNode &&
              !isEndNode &&
              !isHttpRequestNode &&
              !isSerializeNode
            "
            class="bg-white p-4 rounded-lg shadow-sm border border-gray-100 transition-all duration-200 hover:shadow-md"
          >
            <h4 class="text-sm font-medium mb-3">输入字段</h4>
            <InputFieldSelector
              v-model="nodeInputVariables"
              :lf="lf"
              :node-id="node?.id"
            />
          </div>

          <!-- 输出配置 -->
          <div
            v-if="
              hasOutputAnchor &&
              !isConditionNode &&
              !isSwitchNode &&
              !isDelayNode &&
              !isEndNode &&
              !isHttpRequestNode &&
              !isSerializeNode
            "
            class="bg-white p-4 rounded-lg shadow-sm border border-gray-100 transition-all duration-200 hover:shadow-md"
          >
            <h4 class="text-sm font-medium mb-3">输出配置</h4>
            <div class="space-y-4">
              <div class="space-y-2">
                <div class="flex items-center justify-between">
                  <Label
                    >输出数据类型 <span class="text-red-500">*</span></Label
                  >
                </div>
                <Select
                  v-model="outputDataType"
                  class="transition-all duration-200"
                  :disabled="disabled"
                >
                  <SelectTrigger class="text-sm">
                    <SelectValue placeholder="选择输出数据类型" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem
                      v-for="option in DATA_TYPE_OPTIONS"
                      :key="option.value"
                      :value="option.value"
                    >
                      {{ option.label }}
                    </SelectItem>
                  </SelectContent>
                </Select>
                <p class="text-xs text-gray-500">
                  定义此节点输出数据的类型，用于后续节点的类型匹配验证
                </p>
              </div>

              <!-- 输出属性编辑器 -->
              <div v-if="isOutputObject" class="mt-2">
                <OutputPropertiesEditor v-model="outputProperties" />
              </div>
            </div>
          </div>

          <!-- 输入变量编辑器 -->
          <div
            v-if="isStartNode"
            class="bg-white p-4 rounded-lg shadow-sm border border-gray-100 transition-all duration-200 hover:shadow-md"
          >
            <InputVariablesEditor v-model="inputVariables" />
          </div>

          <!-- 输出变量编辑器（结束节点） -->
          <div
            v-if="isEndNode"
            class="bg-white p-4 rounded-lg shadow-sm border border-gray-100 transition-all duration-200 hover:shadow-md"
          >
            <OutputVariablesEditor
              v-model="outputVariables"
              :lf="lf"
              :node-id="node?.id"
            />
          </div>

          <!-- 条件规则编辑器 -->
          <div
            v-if="isConditionNode"
            class="bg-white p-4 rounded-lg shadow-sm border border-gray-100 transition-all duration-200 hover:shadow-md"
          >
            <ConditionRuleEditor
              v-model="conditionRules"
              :lf="lf"
              :node-id="node?.id"
            />
          </div>

          <!-- 开关节点规则编辑器 -->
          <div
            v-if="isSwitchNode"
            class="bg-white p-4 rounded-lg shadow-sm border border-gray-100 transition-all duration-200 hover:shadow-md"
          >
            <SwitchRuleEditor
              v-model="switchRules"
              :lf="lf"
              :node-id="node?.id"
            />
          </div>

          <!-- 节点配置 -->
          <div
            v-if="
              !isConditionNode && !isSwitchNode && !isStartNode && !isEndNode
            "
            class="bg-white p-4 rounded-lg shadow-sm border border-gray-100 transition-all duration-200 hover:shadow-md"
          >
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
                    <span v-if="field.required" class="text-red-500 ml-1"
                      >*</span
                    >
                  </Label>
                  <div
                    v-if="validationErrors[field.key]"
                    class="text-xs text-red-500"
                  >
                    {{ validationErrors[field.key] }}
                  </div>
                </div>

                <Input
                  v-if="field.type === 'text'"
                  :id="field.key"
                  v-model="nodeProperties[field.key]"
                  class="text-sm transition-all duration-200"
                  :class="{
                    'ring-red-200 ring-offset-2 ring-1':
                      validationErrors[field.key],
                  }"
                  :disabled="disabled"
                />

                <UrlFieldSelector
                  v-else-if="field.type === 'url-with-selector'"
                  :id="field.key"
                  v-model="nodeProperties[field.key]"
                  :lf="lf"
                  :node-id="node?.id"
                />

                <Input
                  v-else-if="field.type === 'number'"
                  :id="field.key"
                  v-model.number="nodeProperties[field.key]"
                  type="number"
                  class="text-sm transition-all duration-200"
                  :class="{
                    'ring-red-200 ring-offset-2 ring-1':
                      validationErrors[field.key],
                  }"
                  :disabled="disabled"
                />

                <MonacoEditor
                  v-else-if="field.type === 'textarea'"
                  :id="field.key"
                  v-model="nodeProperties[field.key]"
                  :field-key="field.key"
                  :node-type="node?.type"
                  :language="getEditorLanguageByKey(field.key)"
                  min-height="150px"
                  max-height="400px"
                  :disabled="disabled"
                />

                <Select
                  v-else-if="field.type === 'select'"
                  v-model="nodeProperties[field.key]"
                  class="transition-all duration-200"
                  :class="{
                    'ring-red-200 ring-offset-2 ring-1':
                      validationErrors[field.key],
                  }"
                  :disabled="disabled"
                >
                  <SelectTrigger class="text-sm">
                    <SelectValue :placeholder="field.label" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem
                      v-for="option in field.options"
                      :key="typeof option === 'object' ? option.value : option"
                      :value="
                        typeof option === 'object' ? option.value : option
                      "
                    >
                      {{ typeof option === 'object' ? option.label : option }}
                    </SelectItem>
                  </SelectContent>
                </Select>

                <div
                  v-else-if="field.type === 'boolean'"
                  class="flex items-center gap-2"
                >
                  <Switch
                    :id="field.key"
                    v-model="nodeProperties[field.key]"
                    :disabled="disabled"
                  />
                  <Label :for="field.key" class="text-sm font-normal">
                    {{ field.label }}
                    <span v-if="field.required" class="text-red-500 ml-1"
                      >*</span
                    >
                  </Label>
                </div>

                <RetryCountField
                  v-else-if="field.type === 'retry-count'"
                  v-model="nodeProperties[field.key]"
                  :disabled="disabled"
                />

                <ValueSourceSelector
                  v-else-if="field.type === 'value-source-selector'"
                  v-model="nodeProperties[field.key]"
                  :lf="lf"
                  :node-id="node?.id"
                  :disabled="disabled"
                />

                <!-- 验证错误信息 -->
                <div
                  v-if="validationErrors[field.key]"
                  class="text-xs text-red-500"
                >
                  {{ validationErrors[field.key] }}
                </div>
              </div>
            </div>

            <!-- HTTP参数配置 -->
            <div
              v-if="isHttpRequestNode"
              class="mt-4 pt-4 border-t border-gray-100"
            >
              <HttpParamsConfig
                ref="httpParamsConfigRef"
                v-model:auth-params="nodeProperties.authParams"
                v-model:header-params="nodeProperties.headerParams"
                v-model:body-params="nodeProperties.bodyParams"
                v-model:query-params="nodeProperties.queryParams"
                :lf="lf"
                :node-id="node?.id"
              />
              <div
                v-if="!httpParamsValidation.valid"
                class="mt-2 p-2 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2"
              >
                <AlertTriangle class="h-4 w-4 text-red-600 flex-shrink-0" />
                <span class="text-sm text-red-800"
                  >存在重复的参数键名，请修正后再保存</span
                >
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 底部操作区域 -->
      <div
        class="flex gap-2 p-4 border-t border-gray-200 bg-white flex-shrink-0 shadow-sm"
      >
        <Button
          variant="default"
          size="sm"
          :disabled="hasValidationErrors || disabled"
          :loading="isLoading"
          class="text-sm flex-1 transition-all duration-200 hover:shadow-md"
          @click="handleSaveConfig"
        >
          {{ isLoading ? '保存中...' : '保存' }}
        </Button>
        <Button
          variant="outline"
          size="sm"
          :disabled="isLoading"
          class="text-sm flex-1 transition-all duration-200 hover:shadow-md"
          @click="cancelConfig"
        >
          取消
        </Button>
      </div>
    </SheetContent>
  </Sheet>
</template>
