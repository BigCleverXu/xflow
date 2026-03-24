import { ref, computed, type Ref } from 'vue'
import type { InputVariable } from '@/types/model/node'
import type { Workflow, WorkflowVersion } from '@/types/api/index'
import { workflowApi } from '@/api/workflow'
import { workflowVersionApi } from '@/api/workflow-version'
import { workflowSnapshotApi } from '@/api/workflow-snapshot'
import { useFlowExecutor } from '@/composables/useFlowExecutor'
import { toast } from 'vue-sonner'

export interface UseWorkflowExecutionOptions {
  workflowId: Ref<string>
  currentVersion: Ref<WorkflowVersion | null>
  lfInstance: Ref<any>
}

export function useWorkflowExecution(options: UseWorkflowExecutionOptions) {
  const { workflowId, currentVersion, lfInstance } = options

  const versionNumber = computed(() => currentVersion.value?.versionNumber)

  const { isRunning, executeFlow, stopExecution } = useFlowExecutor({
    lf: lfInstance,
    workflowId,
    versionNumber,
    executorId: 'system',
    executorName: 'System User',
  })

  const isSaving = ref(false)
  const isPublishing = ref(false)
  const hasUnsavedChanges = ref(false)

  const showConfirmDialog = ref(false)
  const confirmDialogConfig = ref({
    title: '',
    description: '',
    onConfirm: () => {},
  })

  const showInputDialog = ref(false)
  const startNodeInputVariables = ref<InputVariable[]>([])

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

  const handlePublish = async (
    workflow: Workflow,
    loadVersions: () => Promise<void>,
    loadSnapshotByVersion: (versionNum: number) => Promise<void>,
  ) => {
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

  const handleCopyVersion = async (
    selectedVersionNumber: number,
    loadVersions: () => Promise<void>,
    loadWorkflow: () => Promise<void>,
  ) => {
    if (!workflowId.value || isPublishing.value) return

    isPublishing.value = true
    try {
      const response = await workflowVersionApi.copyVersion(
        workflowId.value,
        selectedVersionNumber,
      )

      if (response.code === 0 && response.data) {
        await loadVersions()
        await loadWorkflow()
        toast.success('复制版本成功', {
          description: `已创建新版本 v${response.data.versionNumber}`,
        })
      } else {
        toast.error('复制版本失败', { description: response.message })
      }
    } catch {
      toast.error('复制版本失败', { description: '网络错误，请稍后重试' })
    } finally {
      isPublishing.value = false
    }
  }

  const showConfirm = (
    title: string,
    description: string,
  ): Promise<boolean> => {
    return new Promise((resolve) => {
      confirmDialogConfig.value = {
        title,
        description,
        onConfirm: () => resolve(true),
      }
      showConfirmDialog.value = true
    })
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

  const markAsChanged = () => {
    hasUnsavedChanges.value = true
  }

  return {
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
    getStartNodeInputVariables,
    handleFlowRun,
    handleInputVariablesConfirm,
    handleInputVariablesCancel,
    handleStopExecution,
    markAsChanged,
  }
}
