import { ref, computed } from 'vue'
import { workflowApi } from '@/api'
import { usePagination } from '@/composables/usePagination'
import { useZodForm } from '@/composables/useZodForm'
import type { Workflow } from '@/types/api/index'
import type { InputVariable, OutputProperty } from '@/types/model/node'
import { workflowCreateSchema } from '@/schemas/workFlowListSchema'
import { toast } from 'vue-sonner'

export function useWorkflowList() {
  const workflows = ref<Workflow[]>([])
  const loading = ref(false)
  const searchName = ref('')
  const createDialogOpen = ref(false)
  const executionInfoDialogOpen = ref(false)
  const selectedInstanceId = ref('')
  const selectedInputVariables = ref<InputVariable[]>([])
  const selectedOutputProperties = ref<OutputProperty[]>([])
  const deleteDialogOpen = ref(false)
  const workflowToDelete = ref<Workflow | null>(null)

  const {
    currentPage,
    total,
    pageSize,
    totalPages,
    reset: resetPage,
  } = usePagination()

  const createForm = useZodForm({
    schema: workflowCreateSchema,
    initialValues: {
      name: '',
      description: '',
    },
    onSubmit: async (values) => {
      try {
        await workflowApi.create({
          name: values.name,
          description: values.description,
          creatorId: 'current-user',
          creatorName: '当前用户',
        })
        toast.success('工作流创建成功')
        createDialogOpen.value = false
        createForm.resetForm()
        fetchWorkflows()
      } catch (error) {
        toast.error(error instanceof Error ? error.message : '创建失败')
      }
    },
  })

  const handleCreateSubmit = createForm.handleSubmit

  const fetchWorkflows = async () => {
    loading.value = true
    try {
      const response = await workflowApi.list({
        page: currentPage.value,
        limit: pageSize.value,
        name: searchName.value || undefined,
      })
      workflows.value = response.data.items
      total.value = response.data.total
    } catch {
      toast.error('加载失败')
    } finally {
      loading.value = false
    }
  }

  const handleSearch = () => {
    resetPage()
    fetchWorkflows()
  }

  const showDeleteDialog = (workflow: Workflow) => {
    workflowToDelete.value = workflow
    deleteDialogOpen.value = true
  }

  const handleDelete = async () => {
    if (!workflowToDelete.value) return
    try {
      await workflowApi.remove(workflowToDelete.value.id)
      toast.success('删除成功')
      deleteDialogOpen.value = false
      workflowToDelete.value = null
      fetchWorkflows()
    } catch {
      toast.error('删除失败')
    }
  }

  const handleViewExecutionInfo = async (workflow: Workflow) => {
    try {
      const response = await workflowApi.getExecutionInfoByInstanceId(
        workflow.instanceId,
      )
      if (response.code === 0 && response.data) {
        selectedInputVariables.value =
          (response.data.inputVariables as any) || []
        selectedOutputProperties.value =
          (response.data.outputVariables as any) || []
        selectedInstanceId.value = workflow.instanceId
        executionInfoDialogOpen.value = true
      } else {
        toast.error('无法获取执行信息')
      }
    } catch {
      toast.error('加载执行信息失败')
    }
  }

  const isLoading = computed(() => loading.value)
  const isEmpty = computed(() => !loading.value && workflows.value.length === 0)
  const hasWorkflows = computed(() => workflows.value.length > 0)

  return {
    workflows,
    loading,
    searchName,
    createDialogOpen,
    executionInfoDialogOpen,
    selectedInstanceId,
    selectedInputVariables,
    selectedOutputProperties,
    deleteDialogOpen,
    workflowToDelete,
    currentPage,
    total,
    pageSize,
    totalPages,
    createForm,
    handleCreateSubmit,
    fetchWorkflows,
    handleSearch,
    showDeleteDialog,
    handleDelete,
    handleViewExecutionInfo,
    isLoading,
    isEmpty,
    hasWorkflows,
  }
}
