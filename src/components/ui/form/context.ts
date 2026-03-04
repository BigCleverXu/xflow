import { createContext } from 'reka-ui'
import { useField } from 'vee-validate'
import { computed, type Ref, ref, toRef } from 'vue'

export const FORM_ITEM_INJECTION_KEY = Symbol('form-item')

export interface FormItemContext {
  id: string
}

export function useInjectFormItem() {
  return ref<string | null>(null)
}

export const [injectFormField, provideFormField] = createContext<{
  name: Ref<string>
  formMessageId: Ref<string>
  formDescriptionId: Ref<string>
  formItemId: Ref<string>
  error: Ref<string | undefined>
  meta: Ref<{
    touched: boolean
    dirty: boolean
    valid: boolean
    pending: boolean
  }>
}>('FormField')
