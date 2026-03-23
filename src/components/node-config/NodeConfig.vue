<script setup lang="ts">
import { ref, toRef, computed } from 'vue'
import { Form } from '@/components/ui/form'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Sheet, SheetContent } from '@/components/ui/sheet'
import { AlertTriangle } from 'lucide-vue-next'
import InputVariablesEditor from '@/components/variables/InputVariablesEditor.vue'
import OutputVariablesEditor from '@/components/variables/OutputVariablesEditor.vue'
import InputFieldSelector from './InputFieldSelector.vue'
import ConditionRuleEditor from '@/components/rules/ConditionRuleEditor.vue'
import SwitchRuleEditor from '@/components/rules/SwitchRuleEditor.vue'
import HttpParamsConfig from '@/components/http-params/HttpParamsConfig.vue'
import NodeConfigHeader from '@/components/node-config/NodeConfigHeader.vue'
import NodeConfigFooter from '@/components/node-config/NodeConfigFooter.vue'
import NodeNameField from '@/components/node-config/NodeNameField.vue'
import OutputConfigSection from '@/components/node-config/OutputConfigSection.vue'
import NodeConfigFields from '@/components/node-config/NodeConfigFields.vue'
import ConfigSection from '@/components/node-config/ConfigSection.vue'
import { useNodeConfig } from '@/composables/useNodeConfig'
import { useNodeValidation } from '@/composables/useNodeValidation'
import { getNodeColorByType } from '@/utils/nodeUtils'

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
  isDeserializeNode,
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

const {
  configError,
  typeWarning,
  validationErrors,
  validateConfig,
  clearFieldError,
} = useNodeValidation({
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

const getNodeColor = () => {
  return getNodeColorByType(props.node?.type || '')
}

const NODES_WITHOUT_INPUT_SELECTOR = [
  'condition-node',
  'switch-node',
  'delay-node',
  'end-node',
  'http-node',
  'serialize-node',
  'deserialize-node',
]

const showInputFieldSelector = computed(() => {
  return (
    hasInputAnchor.value &&
    !NODES_WITHOUT_INPUT_SELECTOR.includes(props.node?.type)
  )
})

const showOutputConfig = computed(() => {
  return (
    hasOutputAnchor.value &&
    !isConditionNode.value &&
    !isSwitchNode.value &&
    !isDelayNode.value &&
    !isEndNode.value &&
    !isHttpRequestNode.value &&
    !isSerializeNode.value &&
    !isDeserializeNode.value
  )
})

const showNodeConfigFields = computed(() => {
  return (
    !isConditionNode.value &&
    !isSwitchNode.value &&
    !isStartNode.value &&
    !isEndNode.value
  )
})

const handleUpdateNodeProperties = (value: Record<string, any>) => {
  Object.assign(nodeProperties.value, value)
}
</script>

<template>
  <Sheet :open="open" :modal="false" @update:open="handleOpenChange">
    <SheetContent
      side="right"
      class="w-full sm:max-w-xl md:max-w-2xl lg:max-w-3xl p-0 flex flex-col overflow-hidden"
      @interact-outside="handleInteractOutside"
    >
      <NodeConfigHeader
        :node-name="nodeName"
        :node-type="node?.type || ''"
        :node-color="getNodeColor()"
      />

      <div class="flex-1 overflow-y-auto p-4 md:p-6 bg-gray-50">
        <Alert
          v-if="configError"
          variant="destructive"
          class="mb-4 animate-fade-in"
        >
          <AlertTitle class="text-sm font-medium">配置错误</AlertTitle>
          <AlertDescription class="text-sm">{{ configError }}</AlertDescription>
        </Alert>

        <div
          v-if="typeWarning"
          class="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg flex items-start gap-2 animate-fade-in"
        >
          <AlertTriangle class="h-4 w-4 text-yellow-600 mt-0.5 shrink-0" />
          <span class="text-sm text-yellow-800">{{ typeWarning }}</span>
        </div>

        <Form class="space-y-6">
          <NodeNameField v-model="nodeName" :disabled="disabled" />

          <ConfigSection v-if="showInputFieldSelector" title="输入字段">
            <InputFieldSelector
              v-model="nodeInputVariables"
              :lf="lf"
              :node-id="node?.id"
            />
          </ConfigSection>

          <OutputConfigSection
            v-if="showOutputConfig"
            v-model:output-data-type="outputDataType"
            v-model:output-properties="outputProperties"
            :is-output-object="isOutputObject"
            :disabled="disabled"
          />

          <ConfigSection v-if="isStartNode">
            <InputVariablesEditor v-model="inputVariables" />
          </ConfigSection>

          <ConfigSection v-if="isEndNode">
            <OutputVariablesEditor
              v-model="outputVariables"
              :lf="lf"
              :node-id="node?.id"
            />
          </ConfigSection>

          <ConfigSection v-if="isConditionNode">
            <ConditionRuleEditor
              v-model="conditionRules"
              :lf="lf"
              :node-id="node?.id"
            />
          </ConfigSection>

          <ConfigSection v-if="isSwitchNode">
            <SwitchRuleEditor
              v-model="switchRules"
              :lf="lf"
              :node-id="node?.id"
            />
          </ConfigSection>

          <template v-if="showNodeConfigFields">
            <NodeConfigFields
              :config-schema="configSchema"
              :node-properties="nodeProperties"
              :node-type="node?.type"
              :lf="lf"
              :node-id="node?.id"
              :disabled="disabled"
              :validation-errors="validationErrors"
              @update:node-properties="handleUpdateNodeProperties"
              @clear-field-error="clearFieldError"
            />

            <div
              v-if="isHttpRequestNode"
              class="bg-white p-4 rounded-lg shadow-sm border border-gray-100 transition-all duration-200 hover:shadow-md"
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
                <AlertTriangle class="h-4 w-4 text-red-600 shrink-0" />
                <span class="text-sm text-red-800"
                  >存在重复的参数键名，请修正后再保存</span
                >
              </div>
            </div>
          </template>
        </Form>
      </div>

      <NodeConfigFooter
        :is-loading="isLoading"
        :disabled="disabled"
        :has-validation-errors="hasValidationErrors"
        @save="handleSaveConfig"
        @cancel="cancelConfig"
      />
    </SheetContent>
  </Sheet>
</template>
