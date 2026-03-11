<template>
  <div class="min-h-screen bg-background">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="mb-8">
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 class="text-2xl font-semibold text-foreground tracking-tight">工作流列表</h1>
            <p class="mt-1 text-sm text-muted-foreground">管理和监控所有工作流的执行状态</p>
          </div>
          <Dialog v-model:open="createDialogOpen">
            <DialogTrigger as-child>
              <Button class="shadow-sm">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M12 5v14M5 12h14"/>
                </svg>
                创建工作流
              </Button>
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
      </div>

      <div class="bg-card rounded-xl border shadow-sm overflow-hidden">
        <div class="p-4 border-b bg-muted/30">
          <div class="flex items-center gap-4">
            <div class="relative flex-1 max-w-md">
              <svg xmlns="http://www.w3.org/2000/svg" class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="11" cy="11" r="8"/>
                <path d="m21 21-4.3-4.3"/>
              </svg>
              <Input v-model="searchName" placeholder="搜索工作流名称" class="pl-9" @input="handleSearch" />
            </div>
          </div>
        </div>

        <div class="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow class="bg-muted/50 hover:bg-muted/50">
                <TableHead class="font-medium text-muted-foreground">名称</TableHead>
                <TableHead class="font-medium text-muted-foreground">描述</TableHead>
                <TableHead class="font-medium text-muted-foreground">最新版本</TableHead>
                <TableHead class="font-medium text-muted-foreground">发布版本</TableHead>
                <TableHead class="font-medium text-muted-foreground">创建时间</TableHead>
                <TableHead class="font-medium text-muted-foreground">更新时间</TableHead>
                <TableHead class="font-medium text-muted-foreground">发布时间</TableHead>
                <TableHead class="font-medium text-muted-foreground text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-if="loading">
                <TableCell colspan="8" class="text-center py-12">
                  <div class="flex flex-col items-center gap-3">
                    <div class="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
                    <span class="text-muted-foreground">加载中...</span>
                  </div>
                </TableCell>
              </TableRow>
              <TableRow v-else-if="workflows.length === 0">
                <TableCell colspan="8" class="text-center py-12">
                  <div class="flex flex-col items-center gap-3">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-12 w-12 text-muted-foreground/50" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/>
                      <polyline points="14 2 14 8 20 8"/>
                      <line x1="12" x2="12" y1="18" y2="12"/>
                      <line x1="9" x2="15" y1="15" y2="15"/>
                    </svg>
                    <div class="text-center">
                      <p class="text-muted-foreground">暂无工作流数据</p>
                      <p class="text-sm text-muted-foreground/70 mt-1">点击上方按钮创建第一个工作流</p>
                    </div>
                  </div>
                </TableCell>
              </TableRow>
              <TableRow v-for="workflow in workflows" :key="workflow.id" class="group transition-colors hover:bg-muted/50">
                <TableCell class="font-medium text-foreground">{{ workflow.name }}</TableCell>
                <TableCell class="max-w-xs">
                  <span class="text-muted-foreground truncate block" :title="workflow.description || ''">{{ workflow.description || '-' }}</span>
                </TableCell>
                <TableCell>
                  <span class="inline-flex items-center px-2 py-0.5 rounded-md bg-primary/10 text-primary text-sm font-medium">
                    v{{ workflow.currentVersion }}
                  </span>
                </TableCell>
                <TableCell>
                  <span v-if="workflow.latestPublishedVersion" class="inline-flex items-center px-2 py-0.5 rounded-md bg-success/10 text-success text-sm font-medium">
                    v{{ workflow.latestPublishedVersion }}
                  </span>
                  <span v-else class="text-muted-foreground">-</span>
                </TableCell>
                <TableCell class="text-muted-foreground text-sm">{{ formatDate(workflow.createdAt) }}</TableCell>
                <TableCell class="text-muted-foreground text-sm">{{ formatDate(workflow.updatedAt) }}</TableCell>
                <TableCell class="text-muted-foreground text-sm">
                  <span v-if="workflow.latestPublishedAt">{{ formatDate(workflow.latestPublishedAt) }}</span>
                  <span v-else class="text-muted-foreground">-</span>
                </TableCell>
                <TableCell class="text-right">
                  <div class="flex justify-end gap-2 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                    <Button variant="ghost" size="sm" class="h-8 text-primary hover:text-primary hover:bg-primary/10" @click="handleEdit(workflow.id)">
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>
                      </svg>
                      <span class="ml-1 hidden sm:inline">编辑</span>
                    </Button>
                    <Button variant="ghost" size="sm" class="h-8 text-muted-foreground hover:text-foreground hover:bg-muted" @click="handleViewLogs(workflow.id)">
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                        <polyline points="14 2 14 8 20 8"/>
                        <line x1="16" x2="8" y1="13" y2="13"/>
                        <line x1="16" x2="8" y1="17" y2="17"/>
                        <polyline points="10 9 9 9 8 9"/>
                      </svg>
                      <span class="ml-1 hidden sm:inline">日志</span>
                    </Button>
                    <Button variant="ghost" size="sm" class="h-8 text-muted-foreground hover:text-foreground hover:bg-muted" @click="handleViewExecutionInfo(workflow)">
                      <Eye class="h-4 w-4" />
                    </Button>

                    <AlertDialog>
                      <AlertDialogTrigger as-child>
                        <Button variant="ghost" size="sm" class="h-8 text-error hover:text-error hover:bg-error/10"> 
                          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M3 6h18"/>
                            <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/>
                            <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>
                          </svg>
                        </Button>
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

        <div v-if="totalPages > 1" class="p-4 border-t bg-muted/20">
          <div class="flex items-center justify-between">
            <p class="text-sm text-muted-foreground">
              共 <span class="font-medium text-foreground">{{ total }}</span> 条记录
            </p>
            <div class="flex items-center gap-2">
              <Button variant="outline" size="sm" class="h-8" :disabled="currentPage === 1" @click="handlePageChange(currentPage - 1)"> 
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="m15 18-6-6 6-6"/>
                </svg>
                上一页
              </Button>
              <div class="flex items-center gap-1">
                <Button v-for="page in visiblePages" :key="page" :variant="page === currentPage ? 'default' : 'outline'" size="sm" class="h-8 w-8 p-0" @click="handlePageChange(page)">
                  {{ page }}
                </Button>
              </div>
              <Button variant="outline" size="sm" class="h-8" :disabled="currentPage === totalPages" @click="handlePageChange(currentPage + 1)"> 
                下一页
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="m9 18 6-6-6-6"/>
                </svg>
              </Button>
            </div>
          </div>
        </div>
      </div>

      <ExecutionInfoDialog v-model:open="executionInfoDialogOpen" :instance-id="selectedInstanceId" :input-variables="selectedInputVariables" :output-properties="selectedOutputProperties" />
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ref, computed, onMounted } from 'vue'
  import { useRouter } from 'vue-router'
  import { toast } from 'vue-sonner'
  import { z } from 'zod'
  import { Eye } from 'lucide-vue-next'
  import { workflowApi, workflowVersionApi, workflowSnapshotApi } from '@/api'
  import type { Workflow } from '@/types/api/index'
  import type { InputVariable, OutputProperty } from '@/types/model/node'
  import { useZodForm } from '@/composables/useZodForm'
  import Button from '@/components/ui/button/Button.vue'
  import Input from '@/components/ui/input/Input.vue'
  import Textarea from '@/components/ui/textarea/Textarea.vue'
  
  import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
  import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
  import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'
  import { FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/form'
  import ExecutionInfoDialog from '@/components/ExecutionInfoDialog.vue'

  const router = useRouter()

  const workflows = ref<Workflow[]>([])
  const loading = ref(false)
  const currentPage = ref(1)
  const pageSize = ref(10)
  const total = ref(0)
  const searchName = ref('')
  const createDialogOpen = ref(false)
  const executionInfoDialogOpen = ref(false)
  const selectedInstanceId = ref('')
  const selectedInputVariables = ref<InputVariable[]>([])
  const selectedOutputProperties = ref<OutputProperty[]>([])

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
        name: searchName.value || undefined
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

  const handlePageChange = (page: number) => {
    currentPage.value = page
    fetchWorkflows()
  }

  const handleEdit = (id: string) => {
    router.push(`/workflows/${id}`)
  }

  const handleViewLogs = (id: string) => {
    router.push({ name: 'ExecutionList', params: { id } })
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
