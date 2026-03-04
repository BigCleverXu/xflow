import { useField } from 'vee-validate'
import { computed, type Ref, toRef, useId } from 'vue'

interface UseFormFieldOptions {
  name: string | Ref<string>
  defaultValue?: any
}

export function useFormField(options: UseFormFieldOptions) {
  const nameRef = typeof options.name === 'string' ? toRef(() => options.name as string) : options.name

  const field = useField(nameRef, undefined, {
    initialValue: options.defaultValue
  })

  const id = useId()
  const formItemId = id
  const formDescriptionId = `${id}-description`
  const formMessageId = `${id}-message`

  const error = computed(() => field.errorMessage.value as string | undefined)
  const isValid = computed(() => field.meta.valid)
  const isTouched = computed(() => field.meta.touched)
  const isDirty = computed(() => field.meta.dirty)
  const isPending = computed(() => field.meta.pending)

  return {
    id: formItemId,
    name: nameRef,
    value: field.value,
    error,
    errorMessage: field.errorMessage,
    meta: field.meta,
    handleBlur: field.handleBlur,
    handleChange: field.handleChange,
    setValue: field.setValue,
    isValid,
    isTouched,
    isDirty,
    isPending,
    formItemId,
    formDescriptionId,
    formMessageId
  }
}

export function useFormFieldArray(name: string) {
  const { value, errorMessage, meta } = useField<any[]>(name, undefined, {
    initialValue: []
  })

  const items = computed(() => value.value || [])

  const push = (item: any) => {
    value.value = [...(value.value || []), item]
  }

  const remove = (index: number) => {
    const newValue = [...(value.value || [])]
    newValue.splice(index, 1)
    value.value = newValue
  }

  const swap = (indexA: number, indexB: number) => {
    const newValue = [...(value.value || [])]
    const temp = newValue[indexA]
    newValue[indexA] = newValue[indexB]
    newValue[indexB] = temp
    value.value = newValue
  }

  const move = (from: number, to: number) => {
    const newValue = [...(value.value || [])]
    const item = newValue.splice(from, 1)[0]
    newValue.splice(to, 0, item)
    value.value = newValue
  }

  const insert = (index: number, item: any) => {
    const newValue = [...(value.value || [])]
    newValue.splice(index, 0, item)
    value.value = newValue
  }

  const update = (index: number, item: any) => {
    const newValue = [...(value.value || [])]
    newValue[index] = item
    value.value = newValue
  }

  const replace = (newItems: any[]) => {
    value.value = newItems
  }

  return {
    value,
    items,
    errorMessage,
    meta,
    push,
    remove,
    swap,
    move,
    insert,
    update,
    replace
  }
}
