<script setup lang="ts">
  import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { storeToRefs } from 'pinia'
  import { toast } from 'vue-sonner'
  import { ArrowLeft, Save, GitBranch, Clock, Loader2, Upload, Copy } from 'lucide-vue-next'
  import { Button } from '@/components/ui/button'
  import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
  import { Badge } from '@/components/ui/badge'
  import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle
  } from '@/components/ui/alert-dialog'
  import FlowEditor from '@/components/FlowEditor.vue'
  import NodeConfig from '@/components/NodeConfig.vue'
  import { useFlowStore } from '@/stores/flow'
  import { workflowApi } from '@/api/workflow'
  import { workflowVersionApi } from '@/api/workflow-version'
  import { workflowSnapshotApi } from '@/api/workflow-snapshot'
  import type { Workflow, WorkflowVersion, WorkflowSnapshot } from '@/types/api/index'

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
  const hasUnsavedChanges = ref(false)
  const isInitialized = ref(false)

  const showConfirmDialog = ref(false)
  const confirmDialogConfig = ref({
    title: '',
    description: '',
    onConfirm: () => {}
  })

  const lfInstance = ref<any>(null)
  const versionPanelCollapsed = ref(false)

  const { selectedNode, graphData } = storeToRefs(flowStore)

  const workflowStatusMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'outline' | 'destructive' }> = {
    draft: { label: '草稿', variant: 'secondary' },
    published: { label: '已发布', variant: 'default' }
  }

  const currentStatus = computed(() => {
    if (!workflow.value) return { label: '未知', variant: 'secondary' as const }
    return workflowStatusMap[workflow.value.status] || { label: '未知', variant: 'secondary' as const }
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
        selectedVersionNumber.value = response.data.currentVersion
      } else {
        toast.error('加载工作流失败', { description: response.message })
        router.push('/workflows')
      }
    } catch (error) {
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

  const loadLatestSnapshot = async () => {
    if (!workflowId.value) return

    try {
      const versionResponse = await workflowVersionApi.getLatest(workflowId.value)
      if (versionResponse.code === 0 && versionResponse.data) {
        currentVersion.value = versionResponse.data

        const snapshotResponse = await workflowSnapshotApi.getByVersionId(versionResponse.data.id)
        if (snapshotResponse.code === 0 && snapshotResponse.data) {
          currentSnapshot.value = snapshotResponse.data
          if (lfInstance.value && snapshotResponse.data.definition) {
            lfInstance.value.render(snapshotResponse.data.definition)
            flowStore.updateGraphData()
          }
        }
      }
    } catch (error) {
      console.error('加载最新快照失败:', error)
    }
  }

  const loadSnapshotByVersion = async (versionNum: number) => {
    if (!workflowId.value) return

    const version = versions.value.find(v => v.versionNumber === versionNum)
    if (!version) return

    try {
      const snapshotResponse = await workflowSnapshotApi.getByVersionId(version.id)
      if (snapshotResponse.code === 0 && snapshotResponse.data) {
        currentSnapshot.value = snapshotResponse.data
        currentVersion.value = version
        if (lfInstance.value && snapshotResponse.data.definition) {
          lfInstance.value.render(snapshotResponse.data.definition)
          flowStore.updateGraphData()
          hasUnsavedChanges.value = false
          toast.success(`已切换到版本 ${versionNum}`)
        }
      }
    } catch (error) {
      toast.error('加载版本快照失败', { description: '请稍后重试' })
    }
  }

  const handleSave = async () => {
    if (!workflowId.value || !lfInstance.value || isSaving.value) return

    isSaving.value = true
    try {
      const graphData = lfInstance.value.getGraphData()

      const response = await workflowSnapshotApi.saveDraft(workflowId.value, graphData)

      if (response.code === 0) {
        currentSnapshot.value = response.data
        hasUnsavedChanges.value = false
        toast.success('保存成功', { description: '流程定义已保存' })
      } else {
        toast.error('保存失败', { description: response.message })
      }
    } catch (error) {
      toast.error('保存失败', { description: '网络错误，请稍后重试' })
    } finally {
      isSaving.value = false
    }
  }

  const handlePublish = async () => {
    if (!workflowId.value || !lfInstance.value || isPublishing.value) return

    isPublishing.value = true
    try {
      const graphData = lfInstance.value.getGraphData()
      await workflowSnapshotApi.saveDraft(workflowId.value, graphData)

      const response = await workflowApi.publish(workflowId.value)

      if (response.code === 0) {
        workflow.value = response.data
        await loadVersions()
        hasUnsavedChanges.value = false
        toast.success('发布成功', { description: '工作流已发布' })
      } else {
        toast.error('发布失败', { description: response.message })
      }
    } catch (error) {
      toast.error('发布失败', { description: '网络错误，请稍后重试' })
    } finally {
      isPublishing.value = false
    }
  }

  const handleCopyVersion = async () => {
    if (!workflowId.value || isCopying.value) return

    isCopying.value = true
    try {
      const response = await workflowVersionApi.copyVersion(workflowId.value, selectedVersionNumber.value)

      if (response.code === 0 && response.data) {
        await loadVersions()
        await loadWorkflow()
        selectedVersionNumber.value = response.data.versionNumber
        await loadSnapshotByVersion(response.data.versionNumber)
        toast.success('复制版本成功', { description: `已创建新版本 v${response.data.versionNumber}` })
      } else {
        toast.error('复制版本失败', { description: response.message })
      }
    } catch (error) {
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
        onConfirm: () => resolve(true)
      }
      showConfirmDialog.value = true
    })
  }

  const handleVersionChange = async (value: unknown) => {
    const versionNum = typeof value === 'string' ? parseInt(value, 10) : typeof value === 'number' ? value : NaN
    if (isNaN(versionNum)) return

    if (hasUnsavedChanges.value) {
      const confirmed = await showConfirm(
        '切换版本确认',
        '当前有未保存的更改，切换版本将丢失这些更改，是否继续？'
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
        '当前有未保存的更改，离开页面将丢失这些更改，是否继续？'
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

    loadLatestSnapshot().then(() => {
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

  const handleFlowSave = () => {
    hasUnsavedChanges.value = true
  }

  const handleFlowRun = () => {
    toast.info('执行流程功能开发中')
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
    { deep: true }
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
    <header class="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-4 flex-shrink-0 shadow-sm">
      <div class="flex items-center gap-4">
        <Button variant="ghost" size="sm" @click="handleGoBack" class="gap-2">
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
          <Select :model-value="selectedVersionNumber" @update:model-value="handleVersionChange" :disabled="isVersionsLoading || sortedVersions.length === 0">
            <SelectTrigger class="w-36 h-8 text-sm">
              <SelectValue placeholder="选择版本"> v{{ selectedVersionNumber }} </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem v-for="v in sortedVersions" :key="v.id" :value="v.versionNumber"> v{{ v.versionNumber }} </SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Button size="sm" @click="handleSave" :disabled="isSaving || isLoading" class="gap-2">
          <Loader2 v-if="isSaving" class="h-4 w-4 animate-spin" />
          <Save v-else class="h-4 w-4" />
          {{ isSaving ? '保存中...' : '保存' }}
        </Button>

        <Button
          v-if="workflow?.status === 'draft'"
          size="sm"
          @click="handlePublish"
          :disabled="isPublishing || isLoading"
          class="gap-2 bg-green-600 hover:bg-green-700"
        >
          <Loader2 v-if="isPublishing" class="h-4 w-4 animate-spin" />
          <Upload v-else class="h-4 w-4" />
          {{ isPublishing ? '发布中...' : '发布' }}
        </Button>

        <Button
          v-if="workflow?.status === 'published'"
          variant="outline"
          size="sm"
          @click="handleCopyVersion"
          :disabled="isCopying || isLoading"
          class="gap-2"
        >
          <Loader2 v-if="isCopying" class="h-4 w-4 animate-spin" />
          <Copy v-else class="h-4 w-4" />
          {{ isCopying ? '复制中...' : '复制版本' }}
        </Button>
      </div>
    </header>

    <div class="flex-1 flex overflow-hidden">
      <aside :class="['bg-white border-r border-gray-200 flex-shrink-0 transition-all duration-300 overflow-hidden flex flex-col', versionPanelCollapsed ? 'w-0' : 'w-64']">
        <div class="p-3 border-b border-gray-200 flex items-center justify-between bg-gray-50">
          <div class="flex items-center gap-2">
            <Clock class="h-4 w-4 text-gray-500" />
            <span class="text-sm font-medium text-gray-700">版本历史</span>
          </div>
          <Button variant="ghost" size="icon-sm" @click="versionPanelCollapsed = !versionPanelCollapsed" class="h-6 w-6">
            <span class="text-xs">{{ versionPanelCollapsed ? '展开' : '收起' }}</span>
          </Button>
        </div>

        <div v-if="isVersionsLoading" class="flex-1 flex items-center justify-center">
          <Loader2 class="h-5 w-5 animate-spin text-gray-400" />
        </div>

        <div v-else-if="sortedVersions.length === 0" class="flex-1 flex items-center justify-center text-sm text-gray-400">暂无版本记录</div>

        <div v-else class="flex-1 overflow-y-auto">
          <div v-for="v in sortedVersions" :key="v.id" :class="['p-3 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors', selectedVersionNumber === v.versionNumber ? 'bg-blue-50 border-l-2 border-l-blue-500' : '']" @click="handleVersionChange(v.versionNumber)">
            <div class="flex items-center justify-between mb-1">
              <span class="text-sm font-medium text-gray-900">v{{ v.versionNumber }}</span>
              <Badge v-if="v.versionNumber === workflow?.currentVersion" variant="default" class="text-xs">最新</Badge>
            </div>
            <div class="text-xs text-gray-400 mt-1">
              {{ formatDate(v.createdAt) }}
            </div>
          </div>
        </div>
      </aside>

      <div v-if="versionPanelCollapsed" class="w-10 bg-white border-r border-gray-200 flex flex-col items-center py-3 flex-shrink-0">
        <Button variant="ghost" size="icon-sm" @click="versionPanelCollapsed = false" class="h-8 w-8">
          <GitBranch class="h-4 w-4" />
        </Button>
      </div>

      <main class="flex-1 overflow-hidden relative">
        <div v-if="isLoading" class="absolute inset-0 bg-white/80 flex items-center justify-center z-10">
          <div class="flex flex-col items-center gap-3">
            <Loader2 class="h-8 w-8 animate-spin text-blue-500" />
            <span class="text-sm text-gray-500">加载工作流中...</span>
          </div>
        </div>

        <FlowEditor @lf-ready="handleLfReady" @flow-save="handleFlowSave" @flow-run="handleFlowRun" />
      </main>

      <NodeConfig v-if="selectedNode && lfInstance" :node="selectedNode" :lf="lfInstance" :open="!!selectedNode" @close="handleNodeConfigClose" @update="handleNodeUpdate" />
    </div>

    <AlertDialog :open="showConfirmDialog" @update:open="showConfirmDialog = $event">
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{{ confirmDialogConfig.title }}</AlertDialogTitle>
          <AlertDialogDescription>{{ confirmDialogConfig.description }}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel @click="showConfirmDialog = false">取消</AlertDialogCancel>
          <AlertDialogAction @click="confirmDialogConfig.onConfirm(); showConfirmDialog = false">确认</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </div>
</template>
