<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import { toast } from 'vue-sonner'
import {
  ArrowLeft,
  Save,
  GitBranch,
  Loader2,
  Upload,
  Copy,
} from 'lucide-vue-next'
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
import { useFlowExecutor } from '@/composables/useFlowExecutor'
import { workflowApi } from '@/api/workflow'
import { isEmptyFlowData, createDefaultFlowData } from '@/utils/flowUtils'
import { workflowVersionApi } from '@/api/workflow-version'
import { workflowSnapshotApi } from '@/api/workflow-snapshot'
import type {
  Workflow,
  WorkflowVersion,
  WorkflowSnapshot,
} from '@/types/api/index'
import type { InputVariable } from '@/types/model/node'

const route = useRoute()
const router = useRouter()
const flowStore = useFlowStore()

const workflowId = computed(() => route.params.id as string)

const workflow = ref<Workflow | null>(null)
const versions = ref<WorkflowVersion[]>([])
const currentVersion = ref<WorkflowVersion | null>(null)
const currentSnapshot = ref<WorkflowSnapshot | null>(null)
const selectedVersionNumber = ref<number>(1)

const isLoading = ref(false)
const isSaving = ref(false)
const isPublishing = ref(false)
const isCopying = ref(false)
const isVersionsLoading = ref(false)
const isSnapshotLoading = ref(false)
const hasUnsavedChanges = ref(false)
const isInitialized = ref(false)
const previousVersionNumber = ref<number | null>(null)

const showConfirmDialog = ref(false)
const confirmDialogConfig = ref({
  title: '',
  description: '',
  onConfirm: () => {},
})

const showInputDialog = ref(false)
const startNodeInputVariables = ref<InputVariable[]>([])

const lfInstance = ref<any>(null)

const { selectedNode, graphData } = storeToRefs(flowStore)

const { isRunning, executeFlow, stopExecution } = useFlowExecutor({
  lf: lfInstance,
  workflowId,
  versionNumber: computed(() => currentVersion.value?.versionNumber),
  executorId: 'system',
  executorName: 'System User',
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

const versionStatusMap: Record<
  string,
  { label: string; variant: 'secondary' | 'success' | 'outline' }
> = {
  draft: { label: '草稿', variant: 'secondary' },
  published: { label: '已发布', variant: 'success' },
  history: { label: '历史', variant: 'outline' },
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

const getVersionStatus = (version: WorkflowVersion) => {
  const status = version.status || 'draft'
  return (
    versionStatusMap[status] || { label: '草稿', variant: 'secondary' as const }
  )
}

const isReadOnly = computed(() => {
  return currentVersion.value?.status === 'published'
})

const canPublish = computed(() => {
  return (
    currentVersion.value?.status === 'draft' ||
    currentVersion.value?.status === 'history'
  )
})

const canCopyVersion = computed(() => {
  return (
    currentVersion.value?.status === 'published' ||
    currentVersion.value?.status === 'history'
  )
})

const sortedVersions = computed(() => {
  return [...versions.value].sort((a, b) => b.versionNumber - a.versionNumber)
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

const loadVersions = async () => {
  if (!workflowId.value) return

  isVersionsLoading.value = true
  try {
    const response = await workflowVersionApi.list(workflowId.value)
    if (response.code === 0 && response.data) {
      versions.value = response.data
    }
  } catch (error) {
    console.error('加载版本列表失败:', error)
  } finally {
    isVersionsLoading.value = false
  }
}

const loadInitialSnapshot = async () => {
  if (!workflowId.value) return

  isSnapshotLoading.value = true
  try {
    const publishedResponse = await workflowVersionApi.getPublished(
      workflowId.value,
    )

    let targetVersion: WorkflowVersion | null = null

    if (publishedResponse.code === 0 && publishedResponse.data) {
      targetVersion = publishedResponse.data
    } else {
      const versionResponse = await workflowVersionApi.getLatest(
        workflowId.value,
      )
      if (versionResponse.code === 0 && versionResponse.data) {
        targetVersion = versionResponse.data
      }
    }

    if (targetVersion) {
      currentVersion.value = targetVersion
      selectedVersionNumber.value = targetVersion.versionNumber
      previousVersionNumber.value = targetVersion.versionNumber

      const snapshotResponse = await workflowSnapshotApi.getByVersionId(
        targetVersion.id,
      )
      if (snapshotResponse.code === 0 && snapshotResponse.data) {
        currentSnapshot.value = snapshotResponse.data
        if (lfInstance.value && snapshotResponse.data.definition) {
          const definition = snapshotResponse.data.definition
          if (isEmptyFlowData(definition)) {
            const defaultData = createDefaultFlowData({
              containerWidth: lfInstance.value.graphModel.width,
              containerHeight: lfInstance.value.graphModel.height,
            })
            lfInstance.value.render(defaultData)
          } else {
            lfInstance.value.render(definition)
          }
          flowStore.updateGraphData()
        }
      } else {
        toast.error('加载工作流快照失败', {
          description: snapshotResponse.message || '请稍后重试',
        })
      }
    } else {
      toast.error('加载工作流版本失败', { description: '未找到可用版本' })
    }
  } catch {
    toast.error('加载工作流失败', { description: '网络错误，请稍后重试' })
  } finally {
    isSnapshotLoading.value = false
  }
}

const loadSnapshotByVersion = async (versionNum: number) => {
  if (!workflowId.value) return

  const version = versions.value.find((v) => v.versionNumber === versionNum)
  if (!version) {
    toast.error('版本不存在', { description: `未找到版本 v${versionNum}` })
    if (previousVersionNumber.value !== null) {
      selectedVersionNumber.value = previousVersionNumber.value
    }
    return
  }

  isSnapshotLoading.value = true
  previousVersionNumber.value = currentVersion.value?.versionNumber || null

  try {
    const snapshotResponse = await workflowSnapshotApi.getByVersionId(
      version.id,
    )
    if (snapshotResponse.code === 0 && snapshotResponse.data) {
      currentSnapshot.value = snapshotResponse.data
      currentVersion.value = version
      if (lfInstance.value && snapshotResponse.data.definition) {
        const definition = snapshotResponse.data.definition
        if (isEmptyFlowData(definition)) {
          const defaultData = createDefaultFlowData({
            containerWidth: lfInstance.value.graphModel.width,
            containerHeight: lfInstance.value.graphModel.height,
          })
          lfInstance.value.render(defaultData)
        } else {
          lfInstance.value.render(definition)
        }
        flowStore.updateGraphData()
        hasUnsavedChanges.value = false
        toast.success(`已切换到版本 ${versionNum}`)
      }
    } else {
      toast.error('加载版本快照失败', {
        description: snapshotResponse.message || '请稍后重试',
      })
      if (previousVersionNumber.value !== null) {
        selectedVersionNumber.value = previousVersionNumber.value
      }
    }
  } catch {
    toast.error('加载版本快照失败', { description: '网络错误，请稍后重试' })
    if (previousVersionNumber.value !== null) {
      selectedVersionNumber.value = previousVersionNumber.value
    }
  } finally {
    isSnapshotLoading.value = false
  }
}

const handleSave = async () => {
  if (!workflowId.value || !lfInstance.value || isSaving.value) return

  isSaving.value = true
  try {
    const graphData = lfInstance.value.getGraphData()

    const response = await workflowSnapshotApi.saveDraft(
      workflowId.value,
      graphData,
      currentVersion.value?.id,
    )

    if (response.code === 0) {
      currentSnapshot.value = response.data
      hasUnsavedChanges.value = false
      toast.success('保存成功', { description: '流程定义已保存' })
    } else {
      toast.error('保存失败', { description: response.message })
    }
  } catch {
    toast.error('保存失败', { description: '网络错误，请稍后重试' })
  } finally {
    isSaving.value = false
  }
}

const handlePublish = async () => {
  if (!workflowId.value || !lfInstance.value || isPublishing.value) return

  if (!currentVersion.value) {
    toast.error('发布失败', { description: '当前版本不存在' })
    return
  }

  if (currentVersion.value.status === 'published') {
    toast.info('提示', { description: '当前版本已发布，无需重复发布' })
    return
  }

  isPublishing.value = true
  try {
    const graphData = lfInstance.value.getGraphData()
    await workflowSnapshotApi.saveDraft(workflowId.value, graphData)

    const response = await workflowApi.publish(
      workflowId.value,
      currentVersion.value.versionNumber,
    )

    if (response.code === 0) {
      workflow.value = response.data
      await loadVersions()
      await loadSnapshotByVersion(currentVersion.value.versionNumber)
      hasUnsavedChanges.value = false
      toast.success('发布成功', {
        description: `版本 v${currentVersion.value.versionNumber} 已发布`,
      })
    } else {
      toast.error('发布失败', { description: response.message })
    }
  } catch {
    toast.error('发布失败', { description: '网络错误，请稍后重试' })
  } finally {
    isPublishing.value = false
  }
}

const handleCopyVersion = async () => {
  if (!workflowId.value || isCopying.value) return

  isCopying.value = true
  try {
    const response = await workflowVersionApi.copyVersion(
      workflowId.value,
      selectedVersionNumber.value,
    )

    if (response.code === 0 && response.data) {
      await loadVersions()
      await loadWorkflow()
      selectedVersionNumber.value = response.data.versionNumber
      await loadSnapshotByVersion(response.data.versionNumber)
      toast.success('复制版本成功', {
        description: `已创建新版本 v${response.data.versionNumber}`,
      })
    } else {
      toast.error('复制版本失败', { description: response.message })
    }
  } catch {
    toast.error('复制版本失败', { description: '网络错误，请稍后重试' })
  } finally {
    isCopying.value = false
  }
}

const showConfirm = (title: string, description: string): Promise<boolean> => {
  return new Promise((resolve) => {
    confirmDialogConfig.value = {
      title,
      description,
      onConfirm: () => resolve(true),
    }
    showConfirmDialog.value = true
  })
}

const handleVersionChange = async (value: unknown) => {
  const versionNum =
    typeof value === 'string'
      ? parseInt(value, 10)
      : typeof value === 'number'
        ? value
        : NaN
  if (isNaN(versionNum)) return

  if (hasUnsavedChanges.value) {
    const confirmed = await showConfirm(
      '切换版本确认',
      '当前有未保存的更改，切换版本将丢失这些更改，是否继续？',
    )
    if (!confirmed) {
      selectedVersionNumber.value = currentVersion.value?.versionNumber || 1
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
    hasUnsavedChanges.value = true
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

    const response = await workflowSnapshotApi.saveDraft(
      workflowId.value,
      graphData,
      currentVersion.value?.id,
    )

    if (response.code === 0) {
      currentSnapshot.value = response.data
      hasUnsavedChanges.value = false
      const nodeName = node?.text?.value || node?.id || '节点'
      toast.success('保存成功', {
        description: `${nodeName} 配置已保存`,
      })
    } else {
      hasUnsavedChanges.value = true
      toast.error('保存失败', { description: response.message })
    }
  } catch (_error) {
    hasUnsavedChanges.value = true
    toast.error('保存失败', { description: '网络错误，请稍后重试' })
  } finally {
    isSaving.value = false
  }
}

const handleFlowSave = () => {
  hasUnsavedChanges.value = true
}

const getStartNodeInputVariables = (): InputVariable[] => {
  if (!lfInstance.value) return []

  const graphData = lfInstance.value.getGraphData() as any
  const nodes = graphData.nodes || []

  const startNode = nodes.find((node: any) => node.type === 'start-node')

  if (!startNode) {
    return []
  }

  return startNode.properties?.inputVariables || []
}

const handleFlowRun = async () => {
  if (!workflowId.value) {
    toast.error('执行失败', { description: '工作流ID不存在' })
    return
  }

  if (!currentVersion.value) {
    toast.error('执行失败', { description: '当前版本不存在' })
    return
  }

  const inputVariables = getStartNodeInputVariables()

  if (inputVariables.length > 0) {
    startNodeInputVariables.value = inputVariables
    showInputDialog.value = true
  } else {
    const result = await executeFlow()

    if (!result.success) {
      toast.error('执行失败', { description: result.error || '未知错误' })
    }
  }
}

const handleInputVariablesConfirm = async (variables: InputVariable[]) => {
  showInputDialog.value = false

  const result = await executeFlow(variables)

  if (!result.success) {
    toast.error('执行失败', { description: result.error || '未知错误' })
  }
}

const handleInputVariablesCancel = () => {
  showInputDialog.value = false
}

const handleStopExecution = async () => {
  await stopExecution()
  toast.info('执行已停止')
}

const formatDate = (date: Date | string) => {
  const d = typeof date === 'string' ? new Date(date) : date
  return d.toLocaleString('zh-CN')
}

watch(
  graphData,
  () => {
    if (isInitialized.value) {
      hasUnsavedChanges.value = true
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

onMounted(async () => {
  await loadWorkflow()
  await loadVersions()
  window.addEventListener('beforeunload', handleBeforeUnload)
})

onBeforeUnmount(() => {
  window.removeEventListener('beforeunload', handleBeforeUnload)
  flowStore.$reset()
})
</script>

<template>
  <div class="h-screen flex flex-col bg-gray-100 overflow-hidden">
    <header
      class="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-4 flex-shrink-0 shadow-sm"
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
          <GitBranch class="h-4 w-4 text-gray-500" />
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
                      formatDate(v.createdAt)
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
          @click="handlePublish"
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
          @click="handleCopyVersion"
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
