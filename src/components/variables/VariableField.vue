<script setup lang="ts">
import {
  FormControl,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { provideFormField } from '@/components/ui/form/context'
import { Input } from '@/components/ui/input'
import {
  NumberField,
  NumberFieldContent,
  NumberFieldDecrement,
  NumberFieldIncrement,
  NumberFieldInput,
} from '@/components/ui/number-field'
import { MonacoEditor } from '@/components/ui/monaco-editor'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { InputVariable } from '@/types/model/node'
import { DataType } from '@/types/model/node'
import { getTypeLabelCn, getTypeColor } from '@/utils/dataTypeHelpers'
import { generateSchemaFromVariable } from '@/utils/schemaGenerator'
import type { JsonSchema } from '@/types/schema'
import { computed, ref, useId, watch } from 'vue'
import { z } from 'zod'
import {
  Braces,
  CircleAlert,
  Hash,
  ToggleLeft,
  Type,
  Variable,
} from 'lucide-vue-next'

interface Props {
  variable: InputVariable
  modelValue: any
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: any): void
}>()

const id = useId()
const formItemId = ref(id)
const formDescriptionId = ref(`${id}-description`)
const formMessageId = ref(`${id}-message`)
const error = ref<string | undefined>(undefined)
const touched = ref(false)
const jsonError = ref<string | undefined>(undefined)

const schema = computed<JsonSchema | undefined>(() => {
  if (
    (props.variable.type === DataType.OBJECT ||
      props.variable.type === DataType.ARRAY) &&
    props.variable.children &&
    props.variable.children.length > 0
  ) {
    return generateSchemaFromVariable(props.variable)
  }
  return undefined
})

const getTypeIcon = (type: DataType) => {
  const iconMap: Record<DataType, any> = {
    [DataType.STRING]: Type,
    [DataType.NUMBER]: Hash,
    [DataType.BOOLEAN]: ToggleLeft,
    [DataType.OBJECT]: Braces,
    [DataType.ARRAY]: Braces,
    [DataType.NULL]: CircleAlert,
    [DataType.UNDEFINED]: CircleAlert,
    [DataType.ANY]: Variable,
  }
  return iconMap[type] || Variable
}

const PLACEHOLDER_MAP: Record<DataType, string> = {
  [DataType.STRING]: '请输入字符串',
  [DataType.NUMBER]: '请输入数字',
  [DataType.BOOLEAN]: '请选择布尔值',
  [DataType.OBJECT]: '请输入 JSON 对象，如 {"key": "value"}',
  [DataType.ARRAY]: '请输入 JSON 数组，如 [1, 2, 3]',
  [DataType.NULL]: '请输入 null',
  [DataType.UNDEFINED]: '请输入 undefined',
  [DataType.ANY]: '请输入值',
}

const getPlaceholder = (type: DataType): string => {
  return PLACEHOLDER_MAP[type] || '请输入值'
}

const createFieldSchema = (variable: InputVariable): z.ZodTypeAny => {
  let schema: z.ZodTypeAny

  switch (variable.type) {
    case DataType.STRING:
      schema = z.string()
      break
    case DataType.NUMBER:
      schema = z.union([
        z.number(),
        z.string().refine((val) => !isNaN(Number(val)), {
          message: '请输入有效的数字',
        }),
      ])
      break
    case DataType.BOOLEAN:
      schema = z.union([z.boolean(), z.string()])
      break
    case DataType.OBJECT:
      schema = z.string().refine(
        (val) => {
          if (val.trim() === '') return true
          try {
            const parsed = JSON.parse(val)
            return typeof parsed === 'object' && !Array.isArray(parsed)
          } catch {
            return false
          }
        },
        { message: '请输入有效的 JSON 对象' },
      )
      break
    case DataType.ARRAY:
      schema = z.string().refine(
        (val) => {
          if (val.trim() === '') return true
          try {
            const parsed = JSON.parse(val)
            return Array.isArray(parsed)
          } catch {
            return false
          }
        },
        { message: '请输入有效的 JSON 数组' },
      )
      break
    case DataType.NULL:
      schema = z.string()
      break
    case DataType.UNDEFINED:
      schema = z.string()
      break
    case DataType.ANY:
    default:
      schema = z.string()
      break
  }

  if (variable.required) {
    if (variable.type === DataType.STRING) {
      schema = (schema as z.ZodString).min(1, '此字段为必填项')
    } else if (
      variable.type !== DataType.BOOLEAN &&
      variable.type !== DataType.NULL &&
      variable.type !== DataType.UNDEFINED
    ) {
      schema = schema.refine(
        (val) => val !== undefined && val !== null && val !== '',
        { message: '此字段为必填项' },
      )
    }
  } else {
    schema = schema.optional()
  }

  return schema
}

const validateField = (value: any) => {
  const schema = createFieldSchema(props.variable)
  const result = schema.safeParse(value)
  if (!result.success) {
    error.value = result.error.errors[0]?.message
  } else {
    error.value = undefined
  }
}

const handleValueChange = (value: any) => {
  emit('update:modelValue', value)
  if (touched.value) {
    validateField(value)
  }

  if (
    props.variable.type === DataType.OBJECT ||
    props.variable.type === DataType.ARRAY
  ) {
    if (value && typeof value === 'string' && value.trim() !== '') {
      try {
        JSON.parse(value)
        jsonError.value = undefined
      } catch {
        jsonError.value = 'JSON 格式无效'
      }
    } else {
      jsonError.value = undefined
    }
  }
}

const handleBooleanChange = (value: unknown) => {
  if (value === '' || value === undefined || value === null) {
    emit('update:modelValue', '')
  } else {
    emit('update:modelValue', String(value) === 'true')
  }
  if (touched.value) {
    validateField(
      String(value) === 'true' ? true : String(value) === 'false' ? false : '',
    )
  }
}

const handleBlur = () => {
  touched.value = true
  validateField(props.modelValue)
}

provideFormField({
  name: ref(props.variable.id),
  formMessageId,
  formDescriptionId,
  formItemId,
  error: computed(() => error.value),
  meta: computed(() => ({
    touched: touched.value,
    dirty: false,
    valid: !error.value,
    pending: false,
  })),
})

watch(
  () => props.modelValue,
  (newVal) => {
    if (touched.value) {
      validateField(newVal)
    }
  },
  { immediate: true },
)
</script>

<template>
  <div class="variable-field">
    <FormItem>
      <div class="flex items-center gap-2 mb-2">
        <component
          :is="getTypeIcon(variable.type)"
          class="h-4 w-4 text-gray-400 shrink-0"
        />
        <FormLabel
          :required="variable.required"
          class="flex-1 min-w-0 truncate"
        >
          {{ variable.name }}
        </FormLabel>
        <span
          :class="[
            'text-xs px-2 py-1 rounded-md font-medium shrink-0',
            getTypeColor(variable.type),
          ]"
        >
          {{ getTypeLabelCn(variable.type) }}
        </span>
      </div>

      <FormControl v-if="variable.type === DataType.STRING">
        <Input
          :model-value="modelValue"
          :placeholder="getPlaceholder(variable.type)"
          @update:model-value="
            (v: string | number) => handleValueChange(String(v))
          "
          @blur="handleBlur"
        />
      </FormControl>

      <FormControl v-else-if="variable.type === DataType.NUMBER">
        <NumberField
          :model-value="modelValue"
          :format-options="{
            maximumSignificantDigits: 8,
            maximumFractionDigits: 8,
          }"
          :step="0.00000001"
          @update:model-value="
            (v: number | undefined) =>
              handleValueChange(v === undefined ? '' : String(v))
          "
        >
          <NumberFieldContent>
            <NumberFieldDecrement />
            <NumberFieldInput />
            <NumberFieldIncrement />
          </NumberFieldContent>
        </NumberField>
      </FormControl>

      <FormControl v-else-if="variable.type === DataType.BOOLEAN">
        <Select
          :model-value="
            modelValue === true ? 'true' : modelValue === false ? 'false' : ''
          "
          @update:model-value="handleBooleanChange"
        >
          <SelectTrigger @blur="handleBlur">
            <SelectValue :placeholder="getPlaceholder(variable.type)" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="true">true</SelectItem>
            <SelectItem value="false">false</SelectItem>
          </SelectContent>
        </Select>
      </FormControl>

      <template
        v-else-if="
          variable.type === DataType.OBJECT || variable.type === DataType.ARRAY
        "
      >
        <div
          class="rounded-lg overflow-hidden border transition-all duration-200"
          :class="
            jsonError || error
              ? 'border-red-300'
              : 'border-gray-200 focus-within:border-blue-300'
          "
        >
          <MonacoEditor
            :model-value="modelValue"
            :placeholder="getPlaceholder(variable.type)"
            language="json"
            :schema="schema"
            min-height="100px"
            max-height="200px"
            @update:model-value="(v: string) => handleValueChange(v)"
            @blur="handleBlur"
          />
        </div>
        <p
          v-if="jsonError || error"
          class="text-xs text-red-500 mt-1 flex items-center gap-1"
        >
          <CircleAlert class="h-3 w-3" />
          {{ jsonError || error }}
        </p>
      </template>

      <FormControl v-else>
        <Input
          :model-value="modelValue"
          :placeholder="getPlaceholder(variable.type)"
          @update:model-value="
            (v: string | number) => handleValueChange(String(v))
          "
          @blur="handleBlur"
        />
      </FormControl>

      <FormMessage
        v-if="
          error &&
          variable.type !== DataType.OBJECT &&
          variable.type !== DataType.ARRAY
        "
      />
    </FormItem>
  </div>
</template>
