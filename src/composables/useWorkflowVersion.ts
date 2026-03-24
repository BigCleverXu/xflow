import { ref, computed, type Ref } from 'vue'
import type { WorkflowVersion, WorkflowSnapshot } from '@/types/api/index'
import { workflowVersionApi } from '@/api/workflow-version'
import { workflowSnapshotApi } from '@/api/workflow-snapshot'
import { toast } from 'vue-sonner'
import { isEmptyFlowData, createDefaultFlowData } from '@/utils/flowUtils'

export interface UseWorkflowVersionOptions {
  workflowId: Ref<string>
  lfInstance: Ref<any>
  onDefinitionChange?: () => void
}

export function useWorkflowVersion(options: UseWorkflowVersionOptions) {
  const { workflowId, lfInstance, onDefinitionChange } = options

  const versions = ref<WorkflowVersion[]>([])
  const currentVersion = ref<WorkflowVersion | null>(null)
  const currentSnapshot = ref<WorkflowSnapshot | null>(null)
  const selectedVersionNumber = ref<number>(1)
  const previousVersionNumber = ref<number | null>(null)
  const isVersionsLoading = ref(false)
  const isSnapshotLoading = ref(false)

  const versionStatusMap: Record<
    string,
    { label: string; variant: 'secondary' | 'success' | 'outline' }
  > = {
    draft: { label: '草稿', variant: 'secondary' },
    published: { label: '已发布', variant: 'success' },
    history: { label: '历史', variant: 'outline' },
  }

  const sortedVersions = computed(() => {
    return [...versions.value].sort((a, b) => b.versionNumber - a.versionNumber)
  })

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

  const getVersionStatus = (version: WorkflowVersion) => {
    const status = version.status || 'draft'
    return (
      versionStatusMap[status] || {
        label: '草稿',
        variant: 'secondary' as const,
      }
    )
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
          onDefinitionChange?.()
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
            onDefinitionChange?.()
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

  return {
    versions,
    currentVersion,
    currentSnapshot,
    selectedVersionNumber,
    previousVersionNumber,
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
  }
}
