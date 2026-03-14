<script setup lang="ts">
import { computed, watch, ref, useId } from 'vue'
import { provideFormField } from '@/components/ui/form/context'
import FormItem from '@/components/ui/form/FormItem.vue'
import FormLabel from '@/components/ui/form/FormLabel.vue'
import FormControl from '@/components/ui/form/FormControl.vue'
import FormMessage from '@/components/ui/form/FormMessage.vue'
import Input from '@/components/ui/input/Input.vue'
import ConfigSection from './ConfigSection.vue'
import { nodeNameSchema } from '@/schemas/nodeSchema'

interface Props {
  modelValue: string
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  disabled: false,
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
}>()

const id = useId()
const formItemId = ref(id)
const formDescriptionId = ref(`${id}-description`)
const formMessageId = ref(`${id}-message`)
const error = ref<string | undefined>(undefined)
const touched = ref(false)

const localValue = computed({
  get: () => props.modelValue,
  set: (value: string) => {
    emit('update:modelValue', value)
    validateField(value)
  },
})

const validateField = (value: string) => {
  const result = nodeNameSchema.safeParse(value)
  if (!result.success) {
    error.value = result.error.errors[0]?.message
  } else {
    error.value = undefined
  }
}

const handleBlur = () => {
  touched.value = true
  validateField(props.modelValue)
}

provideFormField({
  name: ref('nodeName'),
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
  <ConfigSection title="节点名称">
    <FormItem>
      <FormLabel required>节点key名称</FormLabel>
      <FormControl v-slot="{ id: slotId }">
        <Input
          :id="slotId"
          v-model="localValue"
          placeholder="请输入节点名称"
          :disabled="disabled"
          @blur="handleBlur"
        />
      </FormControl>
      <FormMessage />
    </FormItem>
  </ConfigSection>
</template>
