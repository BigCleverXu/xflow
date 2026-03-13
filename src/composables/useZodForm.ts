import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import type { ZodType, z } from 'zod'
import type { Ref } from 'vue'
import { computed, watch } from 'vue'

interface UseZodFormOptions<T extends ZodType<any>> {
  schema: T
  initialValues?: Ref<z.infer<T>> | z.infer<T>
  onSubmit?: (values: z.infer<T>) => void | Promise<void>
  onInvalidSubmit?: (values: Record<string, any>) => void
}

export function useZodForm<T extends ZodType<any>>(
  options: UseZodFormOptions<T>,
) {
  const { schema, initialValues, onSubmit, onInvalidSubmit } = options

  const form = useForm({
    validationSchema: toTypedSchema(schema),
    initialValues:
      initialValues && 'value' in initialValues
        ? initialValues.value
        : initialValues,
    keepValuesOnUnmount: false,
  })

  const isValid = computed(() => form.meta.value.valid)
  const isDirty = computed(() => form.meta.value.dirty)
  const isSubmitting = computed(() => form.isSubmitting.value)

  const handleSubmit = form.handleSubmit(
    async (values) => {
      if (onSubmit) {
        await onSubmit(values as z.infer<T>)
      }
    },
    ({ values }) => {
      if (onInvalidSubmit) {
        onInvalidSubmit(values)
      }
    },
  )

  const resetForm = (newValues?: any) => {
    form.resetForm({
      values:
        newValues ??
        (initialValues && 'value' in initialValues
          ? initialValues.value
          : initialValues),
    })
  }

  if (initialValues && 'value' in initialValues) {
    watch(
      initialValues,
      (newValues) => {
        if (newValues && !form.meta.value.dirty) {
          form.resetForm({ values: newValues })
        }
      },
      { deep: true },
    )
  }

  return {
    ...form,
    isValid,
    isDirty,
    isSubmitting,
    handleSubmit,
    resetForm,
    values: form.values,
    errors: form.errors,
  }
}
