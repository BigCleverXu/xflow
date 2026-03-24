<script setup lang="ts">
import { toast } from 'vue-sonner'
import { ArrowLeft, Save, Loader2, Upload, Copy } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import FlowEditor from '@/components/flow/FlowEditor.vue'
import NodeConfig from '@/components/node-config/NodeConfig.vue'
import InputVariablesDialog from '@/components/variables/InputVariablesDialog.vue'
import { useFlowStore } from '@/stores/flow'
import { workflowApi } from '@/api/workflow'
import type { Workflow } from '@/types/api/index'
import { formatDateTime } from '@/utils/dateUtils'
import { useWorkflowVersion } from '@/composables/useWorkflowVersion'
import { useWorkflowExecution } from '@/composables/useWorkflowExecution'

const route = useRoute()
const router = useRouter()
const flowStore = useFlowStore()

const workflowId = computed(() => route.params.id as string)

const workflow = ref<Workflow | null>(null)
const isLoading = ref(false)
const isInitialized = ref(false)
const isCopying = ref(false)

const lfInstance = ref<any>(null)

const { selectedNode, graphData } = storeToRefs(flowStore)

const {
  selectedVersionNumber,
  isVersionsLoading,
  isSnapshotLoading,
  sortedVersions,
  isReadOnly,
  canPublish,
  canCopyVersion,
  getVersionStatus,
  loadVersions,
  loadSnapshotByVersion,
  loadInitialSnapshot,
  currentVersion,
} = useWorkflowVersion({
  workflowId,
  lfInstance,
  onDefinitionChange: () => flowStore.updateGraphData(),
})

const {
  isSaving,
  isPublishing,
  hasUnsavedChanges,
  isRunning,
  showConfirmDialog,
  confirmDialogConfig,
  showInputDialog,
  startNodeInputVariables,
  handleSave,
  handlePublish,
  handleCopyVersion,
  showConfirm,
  handleFlowRun,
  handleInputVariablesConfirm,
  handleInputVariablesCancel,
  handleStopExecution,
  markAsChanged,
} = useWorkflowExecution({
  workflowId,
  currentVersion,
  lfInstance,
})

const workflowStatusMap: Record<
  string,
  {
    label: string
    variant: 'default' | 'secondary' | 'outline' | 'destructive'
  }
> = {
  draft: { label: '草稿', variant: 'secondary' },
  published: { label: '已发布', variant: 'default' },
}

const currentStatus = computed(() => {
  if (!workflow.value) return { label: '未知', variant: 'secondary' as const }
  return (
    workflowStatusMap[workflow.value.status] || {
      label: '未知',
      variant: 'secondary' as const,
    }
  )
})

const loadWorkflow = async () => {
  if (!workflowId.value) return

  isLoading.value = true
  try {
    const response = await workflowApi.getById(workflowId.value)
    if (response.code === 0 && response.data) {
      workflow.value = response.data
    } else {
      toast.error('加载工作流失败', { description: response.message })
      router.push('/workflows')
    }
  } catch {
    toast.error('加载工作流失败', { description: '网络错误，请稍后重试' })
    router.push('/workflows')
  } finally {
    isLoading.value = false
  }
}

const handleVersionChange = async (value: unknown) => {
  const versionNum =
    typeof value === 'string'
      ? parseInt(value, 10)
      : typeof value === 'number'
        ? value
        : NaN
  if (isNaN(versionNum)) return

  if (versionNum === selectedVersionNumber.value || isSnapshotLoading.value) {
    return
  }

  if (hasUnsavedChanges.value) {
    const confirmed = await showConfirm(
      '切换版本确认',
      '当前有未保存的更改，切换版本将丢失这些更改，是否继续？',
    )
    if (!confirmed) {
      selectedVersionNumber.value = 1
      return
    }
  }
  selectedVersionNumber.value = versionNum
  loadSnapshotByVersion(versionNum)
}

const handleGoBack = async () => {
  if (hasUnsavedChanges.value) {
    const confirmed = await showConfirm(
      '离开页面确认',
      '当前有未保存的更改，离开页面将丢失这些更改，是否继续？',
    )
    if (!confirmed) {
      return
    }
  }
  router.push('/workflows')
}

const handleLfReady = (lf: any) => {
  lfInstance.value = lf
  flowStore.setLfInstance(lf)

  loadInitialSnapshot().then(() => {
    isInitialized.value = true
  })
}

const handleNodeUpdate = (node: any) => {
  if (lfInstance.value) {
    lfInstance.value.setProperties(node.id, node.properties)
    lfInstance.value.updateText(node.id, node.text?.value || node.id)
    flowStore.updateGraphData()
    markAsChanged()
  }
}

const handleNodeConfigClose = () => {
  flowStore.selectNode(null)
}

const handleNodeConfigSave = async (node: any) => {
  if (!workflowId.value || !lfInstance.value || isSaving.value) return

  isSaving.value = true
  try {
    const graphData = lfInstance.value.getGraphData()
    const { workflowSnapshotApi } = await import('@/api/workflow-snapshot')

    const response = await workflowSnapshotApi.saveDraft(
      workflowId.value,
      graphData,
      currentVersion.value?.id,
    )

    if (response.code === 0) {
      markAsChanged()
      const nodeName = node?.text?.value || node?.id || '节点'
      toast.success('保存成功', {
        description: `${nodeName} 配置已保存`,
      })
    } else {
      toast.error('保存失败', { description: response.message })
    }
  } catch (_error) {
    toast.error('保存失败', { description: '网络错误，请稍后重试' })
  } finally {
    isSaving.value = false
  }
}

const handleFlowSave = () => {
  markAsChanged()
}

const onPublishClick = async () => {
  if (!workflow.value) return
  await handlePublish(workflow.value, loadVersions, loadSnapshotByVersion)
}

const onCopyVersionClick = async () => {
  if (isCopying.value) return
  isCopying.value = true
  try {
    await handleCopyVersion(
      selectedVersionNumber.value,
      loadVersions,
      loadWorkflow,
    )
    selectedVersionNumber.value = workflow.value?.currentVersion || 1
    await loadSnapshotByVersion(selectedVersionNumber.value)
  } finally {
    isCopying.value = false
  }
}

watch(
  graphData,
  () => {
    if (isInitialized.value) {
      markAsChanged()
    }
  },
  { deep: true },
)

const handleBeforeUnload = (event: BeforeUnloadEvent) => {
  if (hasUnsavedChanges.value) {
    event.preventDefault()
    event.returnValue = ''
  }
}

useEventListener(window, 'beforeunload', handleBeforeUnload)

onMounted(async () => {
  await loadWorkflow()
  await loadVersions()
})

onBeforeUnmount(() => {
  flowStore.$reset()
})
</script>

<template>
  <div class="h-screen flex flex-col bg-gray-100 overflow-hidden">
    <header
      class="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-4 shrink-0 shadow-sm"
    >
      <div class="flex items-center gap-4">
        <Button variant="ghost" size="sm" class="gap-2" @click="handleGoBack">
          <ArrowLeft class="h-4 w-4" />
          返回列表
        </Button>
        <div class="h-6 w-px bg-gray-200"></div>
        <div class="flex items-center gap-3">
          <h1 class="text-base font-semibold text-gray-900">
            {{ workflow?.name || '加载中...' }}
          </h1>
          <Badge :variant="currentStatus.variant" class="text-xs">
            {{ currentStatus.label }}
          </Badge>
        </div>
      </div>

      <div class="flex items-center gap-3">
        <div class="flex items-center gap-2">
          <div class="relative">
            <Select
              :model-value="selectedVersionNumber"
              :disabled="
                isVersionsLoading ||
                isSnapshotLoading ||
                sortedVersions.length === 0
              "
              @update:model-value="handleVersionChange"
            >
              <SelectTrigger class="w-36 h-8 text-sm">
                <SelectValue placeholder="选择版本">
                  <span
                    v-if="isSnapshotLoading"
                    class="flex items-center gap-2"
                  >
                    <Loader2 class="h-3 w-3 animate-spin" />
                    加载中...
                  </span>
                  <span v-else>v{{ selectedVersionNumber }}</span>
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem
                  v-for="v in sortedVersions"
                  :key="v.id"
                  :value="v.versionNumber"
                >
                  <div class="flex flex-col gap-0.5">
                    <div class="flex items-center gap-2">
                      <span class="font-medium">v{{ v.versionNumber }}</span>
                      <Badge
                        :variant="getVersionStatus(v).variant"
                        class="text-xs px-1.5 py-0"
                      >
                        {{ getVersionStatus(v).label }}
                      </Badge>
                      <span
                        v-if="v.versionNumber === workflow?.currentVersion"
                        class="text-xs text-green-600 font-medium"
                        >最新</span
                      >
                    </div>
                    <span class="text-xs text-gray-500">{{
                      formatDateTime(v.createdAt)
                    }}</span>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <Button
          size="sm"
          :disabled="isReadOnly || isSaving || isLoading"
          class="gap-2"
          @click="handleSave"
        >
          <Loader2 v-if="isSaving" class="h-4 w-4 animate-spin" />
          <Save v-else class="h-4 w-4" />
          {{ isSaving ? '保存中...' : '保存' }}
        </Button>

        <Button
          v-if="canPublish"
          size="sm"
          :disabled="isPublishing || isLoading || isSnapshotLoading"
          class="gap-2 bg-green-600 hover:bg-green-700"
          @click="onPublishClick"
        >
          <Loader2 v-if="isPublishing" class="h-4 w-4 animate-spin" />
          <Upload v-else class="h-4 w-4" />
          {{ isPublishing ? '发布中...' : '发布' }}
        </Button>

        <Button
          v-if="canCopyVersion"
          variant="outline"
          size="sm"
          :disabled="isCopying || isLoading"
          class="gap-2"
          @click="onCopyVersionClick"
        >
          <Loader2 v-if="isCopying" class="h-4 w-4 animate-spin" />
          <Copy v-else class="h-4 w-4" />
          {{ isCopying ? '复制中...' : '复制版本' }}
        </Button>
      </div>
    </header>

    <div class="flex-1 flex overflow-hidden">
      <main class="flex-1 overflow-hidden relative">
        <div
          v-if="isLoading"
          class="absolute inset-0 bg-white/80 flex items-center justify-center z-10"
        >
          <div class="flex flex-col items-center gap-3">
            <Loader2 class="h-8 w-8 animate-spin text-blue-500" />
            <span class="text-sm text-gray-500">加载工作流中...</span>
          </div>
        </div>

        <FlowEditor
          :disabled="isReadOnly"
          :is-running="isRunning"
          :instance-id="workflow?.instanceId"
          @lf-ready="handleLfReady"
          @flow-save="handleFlowSave"
          @flow-run="handleFlowRun"
          @flow-stop="handleStopExecution"
        />
      </main>

      <NodeConfig
        v-if="selectedNode && lfInstance"
        :node="selectedNode"
        :lf="lfInstance"
        :open="!!selectedNode"
        :disabled="isReadOnly"
        @close="handleNodeConfigClose"
        @update="handleNodeUpdate"
        @save="handleNodeConfigSave"
      />
    </div>

    <AlertDialog
      :open="showConfirmDialog"
      @update:open="showConfirmDialog = $event"
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{{ confirmDialogConfig.title }}</AlertDialogTitle>
          <AlertDialogDescription>{{
            confirmDialogConfig.description
          }}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel @click="showConfirmDialog = false"
            >取消</AlertDialogCancel
          >
          <AlertDialogAction
            @click="
              () => {
                confirmDialogConfig.onConfirm()
                showConfirmDialog = false
              }
            "
            >确认</AlertDialogAction
          >
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>

    <InputVariablesDialog
      :open="showInputDialog"
      :variables="startNodeInputVariables"
      @update:open="showInputDialog = $event"
      @confirm="handleInputVariablesConfirm"
      @cancel="handleInputVariablesCancel"
    />
  </div>
</template>
