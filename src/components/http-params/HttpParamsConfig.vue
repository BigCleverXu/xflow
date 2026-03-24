<script setup lang="ts">
import type {
  AuthParamMapping,
  BodyParamMapping,
  QueryParamMapping,
} from '@/types/model/node'
import { ref } from 'vue'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import AuthParamsEditor from './AuthParamsEditor.vue'
import HeadersEditor from './HeadersEditor.vue'
import { type HttpHeader } from './useHeadersEditor'
import BodyParamsEditor from './BodyParamsEditor.vue'
import QueryParamsEditor from './QueryParamsEditor.vue'

interface Props {
  authParams: AuthParamMapping[]
  headerParams: string | HttpHeader[]
  bodyParams: BodyParamMapping[]
  queryParams: QueryParamMapping[]
  lf: any
  nodeId: string
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'update:authParams', value: AuthParamMapping[]): void
  (e: 'update:headerParams', value: string | HttpHeader[]): void
  (e: 'update:bodyParams', value: BodyParamMapping[]): void
  (e: 'update:queryParams', value: QueryParamMapping[]): void
}>()

const activeTab = ref('auth')

const authParamsRef = ref<InstanceType<typeof AuthParamsEditor> | null>(null)
const bodyParamsRef = ref<InstanceType<typeof BodyParamsEditor> | null>(null)

const updateAuthParams = (value: AuthParamMapping[]) => {
  emit('update:authParams', value)
}

const updateHeaderParams = (value: string | HttpHeader[]) => {
  emit('update:headerParams', value)
}

const updateBodyParams = (value: BodyParamMapping[]) => {
  emit('update:bodyParams', value)
}

const updateQueryParams = (value: QueryParamMapping[]) => {
  emit('update:queryParams', value)
}

const validate = () => {
  const errors: string[] = []
  if (authParamsRef.value) {
    const authResult = authParamsRef.value.validate()
    if (!authResult.valid) {
      errors.push(...authResult.errors)
    }
  }
  if (bodyParamsRef.value) {
    const bodyResult = bodyParamsRef.value.validate()
    if (!bodyResult.valid) {
      errors.push(...bodyResult.errors)
    }
  }
  return { valid: errors.length === 0, errors }
}

defineExpose({
  validate,
})
</script>

<template>
  <div class="http-params-config">
    <Tabs v-model="activeTab" class="w-full">
      <TabsList class="w-full grid grid-cols-4 h-11">
        <TabsTrigger
          value="auth"
          class="text-xs sm:text-sm px-2 sm:px-4 py-1.5 sm:py-2"
          >鉴权参数</TabsTrigger
        >
        <TabsTrigger
          value="query"
          class="text-xs sm:text-sm px-2 sm:px-4 py-1.5 sm:py-2"
          >请求参数</TabsTrigger
        >
        <TabsTrigger
          value="headers"
          class="text-xs sm:text-sm px-2 sm:px-4 py-1.5 sm:py-2"
          >请求头</TabsTrigger
        >
        <TabsTrigger
          value="body"
          class="text-xs sm:text-sm px-2 sm:px-4 py-1.5 sm:py-2"
          >请求体</TabsTrigger
        >
      </TabsList>

      <TabsContent value="auth" class="mt-2 sm:mt-4 px-1 sm:px-0">
        <AuthParamsEditor
          ref="authParamsRef"
          :model-value="props.authParams"
          :lf="props.lf"
          :node-id="props.nodeId"
          @update:model-value="updateAuthParams"
        />
      </TabsContent>

      <TabsContent value="query" class="mt-2 sm:mt-4 px-1 sm:px-0">
        <QueryParamsEditor
          :model-value="props.queryParams"
          :lf="props.lf"
          :node-id="props.nodeId"
          @update:model-value="updateQueryParams"
        />
      </TabsContent>

      <TabsContent value="headers" class="mt-2 sm:mt-4 px-1 sm:px-0">
        <HeadersEditor
          :model-value="props.headerParams"
          :lf="props.lf"
          :node-id="props.nodeId"
          @update:model-value="updateHeaderParams"
        />
      </TabsContent>

      <TabsContent value="body" class="mt-2 sm:mt-4 px-1 sm:px-0">
        <BodyParamsEditor
          ref="bodyParamsRef"
          :model-value="props.bodyParams"
          :lf="props.lf"
          :node-id="props.nodeId"
          @update:model-value="updateBodyParams"
        />
      </TabsContent>
    </Tabs>
  </div>
</template>
