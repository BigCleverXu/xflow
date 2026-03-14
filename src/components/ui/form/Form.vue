<script setup lang="ts">
import { Form } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import type { ZodType } from 'zod'
import { computed } from 'vue'

interface Props {
  schema?: ZodType<any>
  initialValues?: Record<string, any>
  keepValues?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  schema: undefined,
  initialValues: undefined,
  keepValues: false,
})

const emit = defineEmits<{
  (e: 'submit', values: Record<string, any>): void
  (e: 'invalid-submit', values: Record<string, any>): void
}>()

const validationSchema = computed(() => {
  if (props.schema) {
    return toTypedSchema(props.schema)
  }
  return undefined
})

const handleSubmit = (values: Record<string, any>) => {
  emit('submit', values)
}
</script>

<template>
  <Form
    :validation-schema="validationSchema"
    :initial-values="initialValues"
    :keep-values="keepValues"
    @submit="handleSubmit"
    @invalid-submit="(values: any) => emit('invalid-submit', values)"
  >
    <slot />
  </Form>
</template>
