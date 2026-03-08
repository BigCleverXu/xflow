<template>
  <div class="p-6">
    <div class="mb-6">
      <h1 class="text-2xl font-bold">工作流列表</h1>
    </div>

    <div class="mb-4 flex items-center gap-4">
      <div class="flex-1">
        <Input v-model="searchName" placeholder="搜索工作流名称" @input="handleSearch" />
      </div>
      <Select v-model="filterStatus" @update:model-value="handleFilter">
        <SelectTrigger class="w-40">
          <SelectValue placeholder="状态筛选" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">全部状态</SelectItem>
          <SelectItem value="draft">草稿</SelectItem>
          <SelectItem value="published">已发布</SelectItem>
        </SelectContent>
      </Select>
      <Dialog v-model:open="createDialogOpen">
        <DialogTrigger as-child>
          <Button>创建工作流</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>创建工作流</DialogTitle>
            <DialogDescription>填写工作流基本信息</DialogDescription>
          </DialogHeader>
          <form @submit="handleCreateSubmit">
            <div class="space-y-4">
              <FormField name="name" v-slot="{ value, error }">
                <FormItem>
                  <FormLabel>名称</FormLabel>
                  <FormControl>
                    <Input :model-value="value" placeholder="请输入工作流名称" @update:model-value="createForm.setFieldValue('name', String($event))" />
                  </FormControl>
                  <FormMessage>{{ error }}</FormMessage>
                </FormItem>
              </FormField>
              <FormField name="description" v-slot="{ value, error }">
                <FormItem>
                  <FormLabel>描述</FormLabel>
                  <FormControl>
                    <Textarea :model-value="value" placeholder="请输入工作流描述（可选）" @update:model-value="createForm.setFieldValue('description', String($event))" />
                  </FormControl>
                  <FormMessage>{{ error }}</FormMessage>
                </FormItem>
              </FormField>
            </div>
            <DialogFooter class="mt-4">
              <Button type="button" variant="outline" @click="createDialogOpen = false"> 取消 </Button>
              <Button type="submit" :disabled="createForm.isSubmitting.value"> 创建 </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>

    <div class="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>名称</TableHead>
            <TableHead>描述</TableHead>
            <TableHead>最新版本</TableHead>
            <TableHead>发布版本</TableHead>
            <TableHead>创建时间</TableHead>
            <TableHead>更新时间</TableHead>
            <TableHead>发布时间</TableHead>
            <TableHead class="text-right">操作</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow v-if="loading">
            <TableCell colspan="8" class="text-center"> 加载中... </TableCell>
          </TableRow>
          <TableRow v-else-if="workflows.length === 0">
            <TableCell colspan="8" class="text-center"> 暂无数据 </TableCell>
          </TableRow>
          <TableRow v-for="workflow in workflows" :key="workflow.id">
            <TableCell class="font-medium">{{ workflow.name }}</TableCell>
            <TableCell class="max-w-xs truncate">{{ workflow.description || '-' }}</TableCell>
            <TableCell>
              <div class="flex items-center gap-2">
                <span>v{{ workflow.currentVersion }}</span>
              </div>
            </TableCell>
            <TableCell>
              <span v-if="workflow.latestPublishedVersion">v{{ workflow.latestPublishedVersion }}</span>
              <span v-else class="text-muted-foreground">-</span>
            </TableCell>
            <TableCell>{{ formatDate(workflow.createdAt) }}</TableCell>
            <TableCell>{{ formatDate(workflow.updatedAt) }}</TableCell>
            <TableCell>
              <span v-if="workflow.latestPublishedAt">{{ formatDate(workflow.latestPublishedAt) }}</span>
              <span v-else class="text-muted-foreground">-</span>
            </TableCell>
            <TableCell class="text-right">
              <div class="flex justify-end gap-2">
                <Button variant="outline" size="sm" @click="handleEdit(workflow.id)"> 编辑 </Button>
                <Button variant="outline" size="sm" @click="handleViewExecutionInfo(workflow)">
                  <Eye class="h-4 w-4" />
                </Button>
                <Button variant="outline" size="sm" :disabled="copyingWorkflowId === workflow.id" @click="handleCopy(workflow)">
                  <Copy class="h-4 w-4" />
                </Button>
                <Button v-if="workflow.status === 'draft'" variant="outline" size="sm" @click="handlePublish(workflow.id)"> 发布 </Button>
                <AlertDialog>
                  <AlertDialogTrigger as-child>
                    <Button variant="destructive" size="sm"> 删除 </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>确认删除</AlertDialogTitle>
                      <AlertDialogDescription> 确定要删除工作流"{{ workflow.name }}"吗？此操作无法撤销。 </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>取消</AlertDialogCancel>
                      <AlertDialogAction @click="handleDelete(workflow.id)"> 确认删除 </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>

    <div v-if="totalPages > 1" class="mt-4 flex items-center justify-center gap-2">
      <Button variant="outline" size="sm" :disabled="currentPage === 1" @click="handlePageChange(currentPage - 1)"> 上一页 </Button>
      <div class="flex items-center gap-1">
        <Button v-for="page in visiblePages" :key="page" :variant="page === currentPage ? 'default' : 'outline'" size="sm" @click="handlePageChange(page)">
          {{ page }}
        </Button>
      </div>
      <Button variant="outline" size="sm" :disabled="currentPage === totalPages" @click="handlePageChange(currentPage + 1)"> 下一页 </Button>
    </div>

    <ExecutionInfoDialog v-model:open="executionInfoDialogOpen" :instance-id="selectedInstanceId" :input-variables="selectedInputVariables" :output-properties="selectedOutputProperties" />
  </div>
</template>

<script setup lang="ts">
  import { ref, computed, onMounted } from 'vue'
  import { useRouter } from 'vue-router'
  import { toast } from 'vue-sonner'
  import { z } from 'zod'
  import { Copy, Eye } from 'lucide-vue-next'
  import { workflowApi, workflowVersionApi, workflowSnapshotApi } from '@/api'
  import type { Workflow, WorkflowStatus, VersionStatus } from '@/types/api/index'
  import type { InputVariable, OutputProperty } from '@/types/model/node'
  import { useZodForm } from '@/composables/useZodForm'
  import Button from '@/components/ui/button/Button.vue'
  import Input from '@/components/ui/input/Input.vue'
  import Textarea from '@/components/ui/textarea/Textarea.vue'
  import Badge from '@/components/ui/badge/Badge.vue'
  import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
  import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
  import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'
  import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
  import { FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/form'
  import ExecutionInfoDialog from '@/components/ExecutionInfoDialog.vue'

  const router = useRouter()

  const workflows = ref<Workflow[]>([])
  const loading = ref(false)
  const currentPage = ref(1)
  const pageSize = ref(10)
  const total = ref(0)
  const searchName = ref('')
  const filterStatus = ref<WorkflowStatus | 'all'>('all')
  const createDialogOpen = ref(false)
  const executionInfoDialogOpen = ref(false)
  const selectedInstanceId = ref('')
  const selectedInputVariables = ref<InputVariable[]>([])
  const selectedOutputProperties = ref<OutputProperty[]>([])
  const copyingWorkflowId = ref<string | null>(null)

  const totalPages = computed(() => Math.ceil(total.value / pageSize.value))

  const visiblePages = computed(() => {
    const pages: number[] = []
    const start = Math.max(1, currentPage.value - 2)
    const end = Math.min(totalPages.value, currentPage.value + 2)
    for (let i = start; i <= end; i++) {
      pages.push(i)
    }
    return pages
  })

  const createSchema = z.object({
    name: z.string().min(1, '名称不能为空').max(100, '名称不能超过100个字符'),
    description: z.string().max(500, '描述不能超过500个字符').optional()
  })

  const createForm = useZodForm({
    schema: createSchema,
    initialValues: {
      name: '',
      description: ''
    },
    onSubmit: async values => {
      try {
        await workflowApi.create({
          name: values.name,
          description: values.description,
          creatorId: 'current-user',
          creatorName: '当前用户'
        })
        toast.success('工作流创建成功')
        createDialogOpen.value = false
        createForm.resetForm()
        fetchWorkflows()
      } catch (error) {
        toast.error('创建失败')
      }
    }
  })

  const handleCreateSubmit = createForm.handleSubmit

  const fetchWorkflows = async () => {
    loading.value = true
    try {
      const response = await workflowApi.list({
        page: currentPage.value,
        limit: pageSize.value,
        name: searchName.value || undefined,
        status: filterStatus.value === 'all' ? undefined : filterStatus.value
      })
      workflows.value = response.data.items
      total.value = response.data.total
    } catch (error) {
      toast.error('加载失败')
    } finally {
      loading.value = false
    }
  }

  const handleSearch = () => {
    currentPage.value = 1
    fetchWorkflows()
  }

  const handleFilter = () => {
    currentPage.value = 1
    fetchWorkflows()
  }

  const handlePageChange = (page: number) => {
    currentPage.value = page
    fetchWorkflows()
  }

  const handleEdit = (id: string) => {
    router.push(`/workflows/${id}`)
  }

  const handlePublish = async (id: string) => {
    try {
      await workflowApi.publish(id)
      toast.success('发布成功')
      fetchWorkflows()
    } catch (error) {
      toast.error('发布失败')
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await workflowApi.remove(id)
      toast.success('删除成功')
      fetchWorkflows()
    } catch (error) {
      toast.error('删除失败')
    }
  }

  const handleCopy = async (workflow: Workflow) => {
    copyingWorkflowId.value = workflow.id
    try {
      const response = await workflowVersionApi.copyVersion(workflow.id, workflow.currentVersion)
      if (response.code === 0) {
        toast.success('复制成功', { description: `已创建工作流副本` })
        fetchWorkflows()
      } else {
        toast.error('复制失败', { description: response.message })
      }
    } catch (error) {
      toast.error('复制失败')
    } finally {
      copyingWorkflowId.value = null
    }
  }

  const handleViewExecutionInfo = async (workflow: Workflow) => {
    try {
      const response = await workflowApi.getExecutionInfoByInstanceId(workflow.instanceId)
      if (response.code === 0 && response.data) {
        selectedInputVariables.value = (response.data.inputVariables as any) || []
        selectedOutputProperties.value = (response.data.outputVariables as any) || []
        selectedInstanceId.value = workflow.instanceId
        executionInfoDialogOpen.value = true
      } else {
        toast.error('无法获取执行信息')
      }
    } catch (error) {
      toast.error('加载执行信息失败')
    }
  }

  const getStatusBadgeVariant = (status: WorkflowStatus) => {
    const variants: Record<WorkflowStatus, 'secondary' | 'success'> = {
      draft: 'secondary',
      published: 'success'
    }
    return variants[status]
  }

  const getStatusText = (status: WorkflowStatus) => {
    const texts: Record<WorkflowStatus, string> = {
      draft: '草稿',
      published: '已发布'
    }
    return texts[status]
  }

  const getVersionStatusBadgeVariant = (status: VersionStatus) => {
    const variants: Record<VersionStatus, 'secondary' | 'success' | 'outline'> = {
      draft: 'secondary',
      published: 'success',
      history: 'outline'
    }
    return variants[status]
  }

  const getVersionStatusText = (status: VersionStatus) => {
    const texts: Record<VersionStatus, string> = {
      draft: '草稿',
      published: '已发布',
      history: '历史'
    }
    return texts[status]
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  onMounted(() => {
    fetchWorkflows()
  })
</script>
