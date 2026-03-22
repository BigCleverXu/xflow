<script setup lang="ts">
import { Input } from '@/components/ui/input'
import {
  NumberField,
  NumberFieldContent,
  NumberFieldDecrement,
  NumberFieldIncrement,
  NumberFieldInput,
} from '@/components/ui/number-field'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import {
  MonacoEditor,
  type SupportedLanguage,
} from '@/components/ui/monaco-editor'
import UrlFieldSelector from '@/components/http-params/UrlFieldSelector.vue'
import RetryCountField from './RetryCountField.vue'
import ValueSourceSelector from '@/components/selectors/ValueSourceSelector.vue'
import OutputTypeEditor from '@/components/variables/OutputTypeEditor.vue'
import ConfigSection from './ConfigSection.vue'
import { getEditorLanguage } from '@/utils/nodeUtils'
import type { ConfigField } from '@/schemas/nodeSchema'
import type { OutputTypeProperty } from '@/types/model/node'

interface NodeConfigFieldsProps {
  configSchema: ConfigField[]
  nodeProperties: Record<string, any>
  nodeType: string
  lf: any
  nodeId: string
  disabled?: boolean
  validationErrors?: Record<string, string>
}

interface NodeConfigFieldsEmits {
  (e: 'update:nodeProperties', value: Record<string, any>): void
  (e: 'clearFieldError', fieldName: string): void
}

const props = withDefaults(defineProps<NodeConfigFieldsProps>(), {
  disabled: false,
  validationErrors: () => ({}),
})

const emit = defineEmits<NodeConfigFieldsEmits>()

const getEditorLanguageByKey = (fieldKey: string): SupportedLanguage => {
  return getEditorLanguage(fieldKey) as SupportedLanguage
}

const updateField = (key: string, value: any) => {
  emit('clearFieldError', key)
  emit('update:nodeProperties', {
    ...props.nodeProperties,
    [key]: value,
  })
}

const convertPropertyToOutputProperty = (
  prop: OutputTypeProperty,
  parentId: string,
): any => {
  const outputProp: any = {
    id: `${parentId}_${prop.id}`,
    name: prop.name,
    type: prop.type,
  }
  if (prop.children && prop.children.length > 0) {
    outputProp.children = prop.children.map((child) =>
      convertPropertyToOutputProperty(child, outputProp.id),
    )
  }
  return outputProp
}

const updateOutputTypeConfig = (value: any) => {
  const outputProperties =
    value.properties?.map((prop: OutputTypeProperty) =>
      convertPropertyToOutputProperty(prop, props.nodeId),
    ) || []
  emit('update:nodeProperties', {
    ...props.nodeProperties,
    outputTypeConfig: value,
    outputProperties,
  })
}
</script>

<template>
  <ConfigSection title="节点配置">
    <div class="space-y-4">
      <div
        v-for="(field, index) in configSchema"
        :key="index"
        class="space-y-2 transition-all duration-200"
      >
        <div class="flex items-center justify-between">
          <Label :for="field.key">
            {{ field.label }}
            <span v-if="field.required" class="text-red-500 ml-1">*</span>
          </Label>
          <div v-if="validationErrors[field.key]" class="text-xs text-red-500">
            {{ validationErrors[field.key] }}
          </div>
        </div>

        <Input
          v-if="field.type === 'text'"
          :id="field.key"
          :model-value="nodeProperties[field.key]"
          class="text-sm transition-all duration-200"
          :class="{
            'ring-red-200 ring-offset-2 ring-1': validationErrors[field.key],
          }"
          :disabled="disabled"
          @update:model-value="updateField(field.key, $event)"
        />

        <UrlFieldSelector
          v-else-if="field.type === 'url-with-selector'"
          :id="field.key"
          :model-value="nodeProperties[field.key]"
          :lf="lf"
          :node-id="nodeId"
          @update:model-value="updateField(field.key, $event)"
        />

        <NumberField
          v-else-if="field.type === 'number'"
          :id="field.key"
          :model-value="nodeProperties[field.key]"
          :format-options="{
            maximumSignificantDigits: 8,
            maximumFractionDigits: 8,
          }"
          :step="0.00000001"
          class="text-sm transition-all duration-200"
          :class="{
            'ring-red-200 ring-offset-2 ring-1': validationErrors[field.key],
          }"
          :disabled="disabled"
          @update:model-value="updateField(field.key, $event)"
        >
          <NumberFieldContent>
            <NumberFieldDecrement />
            <NumberFieldInput />
            <NumberFieldIncrement />
          </NumberFieldContent>
        </NumberField>

        <MonacoEditor
          v-else-if="field.type === 'textarea'"
          :id="field.key"
          :model-value="nodeProperties[field.key]"
          :field-key="field.key"
          :node-type="nodeType"
          :language="getEditorLanguageByKey(field.key)"
          min-height="150px"
          max-height="400px"
          :disabled="disabled"
          @update:model-value="updateField(field.key, $event)"
        />

        <Select
          v-else-if="field.type === 'select'"
          :model-value="nodeProperties[field.key]"
          class="transition-all duration-200"
          :class="{
            'ring-red-200 ring-offset-2 ring-1': validationErrors[field.key],
          }"
          :disabled="disabled"
          @update:model-value="updateField(field.key, $event)"
        >
          <SelectTrigger class="text-sm">
            <SelectValue :placeholder="field.label" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem
              v-for="option in field.options"
              :key="typeof option === 'object' ? option.value : option"
              :value="typeof option === 'object' ? option.value : option"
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
            :checked="nodeProperties[field.key]"
            :disabled="disabled"
            @update:checked="updateField(field.key, $event)"
          />
          <Label :for="field.key">
            {{ field.label }}
            <span v-if="field.required" class="text-red-500 ml-1">*</span>
          </Label>
        </div>

        <RetryCountField
          v-else-if="field.type === 'retry-count'"
          :model-value="nodeProperties[field.key]"
          :disabled="disabled"
          @update:model-value="updateField(field.key, $event)"
        />

        <ValueSourceSelector
          v-else-if="field.type === 'value-source-selector'"
          :model-value="nodeProperties[field.key]"
          :lf="lf"
          :node-id="nodeId"
          :disabled="disabled"
          :allowed-data-types="field.allowedDataTypes"
          @update:model-value="updateField(field.key, $event)"
        />

        <OutputTypeEditor
          v-else-if="field.type === 'output-type-editor'"
          :model-value="nodeProperties[field.key]"
          :disabled="disabled"
          :show-title="false"
          @update:model-value="updateOutputTypeConfig"
        />

        <div v-if="validationErrors[field.key]" class="text-xs text-red-500">
          {{ validationErrors[field.key] }}
        </div>
      </div>
    </div>
  </ConfigSection>
</template>
