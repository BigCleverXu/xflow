<script setup lang="ts">
import { useField } from 'vee-validate'
import { provideFormField } from './context'
import { computed, ref, toRef, useId } from 'vue'

interface Props {
  name: string
  defaultValue?: any
}

const props = defineProps<Props>()

const nameRef = toRef(props, 'name')
const { value, errorMessage, meta } = useField(nameRef, undefined, {
  initialValue: props.defaultValue,
})

const id = useId()
const formItemId = ref(id)
const formDescriptionId = ref(`${id}-description`)
const formMessageId = ref(`${id}-message`)

const error = computed(() => errorMessage.value as string | undefined)

provideFormField({
  name: nameRef,
  formMessageId,
  formDescriptionId,
  formItemId,
  error,
  meta: computed(() => ({
    touched: meta.touched,
    dirty: meta.dirty,
    valid: meta.valid,
    pending: meta.pending,
  })),
})
</script>

<template>
  <slot :value="value" :error="error" :meta="meta" />
</template>
