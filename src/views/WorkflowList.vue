<script setup lang="ts">
import Button from '@/components/ui/button/Button.vue'
import Input from '@/components/ui/input/Input.vue'
import { Pagination } from '@/components/ui/pagination'
import Textarea from '@/components/ui/textarea/Textarea.vue'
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { FilePlus, Plus, Search } from 'lucide-vue-next'

import ExecutionInfoDialog from '@/components/logs-info/ExecutionInfoDialog.vue'
import WorkflowListItem from '@/views/WorkflowListItem.vue'
import { useWorkflowList } from '@/composables/useWorkflowList'

const router = useRouter()

const {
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
} = useWorkflowList()

const handleEdit = (id: string) => {
  router.push(`/workflows/${id}`)
}

const handleViewLogs = (id: string) => {
  router.push({ name: 'ExecutionList', params: { id } })
}

onMounted(() => {
  fetchWorkflows()
})
</script>
<template>
  <div class="min-h-screen bg-background">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="mb-8">
        <div
          class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
        >
          <div>
            <h1 class="text-2xl font-semibold text-foreground tracking-tight">
              工作流列表
            </h1>
            <p class="mt-1 text-sm text-muted-foreground">
              管理和监控所有工作流的执行状态
            </p>
          </div>
          <Dialog v-model:open="createDialogOpen">
            <DialogTrigger as-child>
              <Button class="shadow-sm">
                <Plus class="h-4 w-4 mr-2" />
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
                  <FormField v-slot="{ value, error }" name="name">
                    <FormItem>
                      <FormLabel>名称</FormLabel>
                      <FormControl>
                        <Input
                          :model-value="value"
                          placeholder="请输入工作流名称"
                          @update:model-value="
                            createForm.setFieldValue('name', String($event))
                          "
                        />
                      </FormControl>
                      <FormMessage>{{ error }}</FormMessage>
                    </FormItem>
                  </FormField>
                  <FormField v-slot="{ value, error }" name="description">
                    <FormItem>
                      <FormLabel>描述</FormLabel>
                      <FormControl>
                        <Textarea
                          :model-value="value"
                          placeholder="请输入工作流描述（可选）"
                          @update:model-value="
                            createForm.setFieldValue(
                              'description',
                              String($event),
                            )
                          "
                        />
                      </FormControl>
                      <FormMessage>{{ error }}</FormMessage>
                    </FormItem>
                  </FormField>
                </div>
                <DialogFooter class="mt-4">
                  <Button
                    type="button"
                    variant="outline"
                    @click="createDialogOpen = false"
                  >
                    取消
                  </Button>
                  <Button
                    type="submit"
                    :disabled="createForm.isSubmitting.value"
                  >
                    创建
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div class="bg-card rounded-xl border shadow-sm overflow-hidden">
        <div class="p-4 border-b bg-muted/30">
          <div class="flex items-center gap-4">
            <div class="flex gap-2 flex-1 max-w-md">
              <div class="relative flex-1">
                <Search
                  class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"
                />
                <Input
                  v-model="searchName"
                  placeholder="搜索工作流名称"
                  class="pl-9"
                />
              </div>
              <Button
                variant="default"
                :disabled="loading"
                @click="handleSearch"
              >
                <Search v-if="!loading" class="h-4 w-4" />
                <div
                  v-else
                  class="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"
                ></div>
              </Button>
            </div>
          </div>
        </div>

        <div class="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow class="bg-muted/50 hover:bg-muted/50">
                <TableHead class="font-medium text-muted-foreground"
                  >名称</TableHead
                >
                <TableHead class="font-medium text-muted-foreground"
                  >描述</TableHead
                >
                <TableHead class="font-medium text-muted-foreground"
                  >最新版本</TableHead
                >
                <TableHead class="font-medium text-muted-foreground"
                  >发布版本</TableHead
                >
                <TableHead class="font-medium text-muted-foreground"
                  >创建时间</TableHead
                >
                <TableHead class="font-medium text-muted-foreground"
                  >更新时间</TableHead
                >
                <TableHead class="font-medium text-muted-foreground"
                  >发布时间</TableHead
                >
                <TableHead class="font-medium text-muted-foreground text-right"
                  >操作</TableHead
                >
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-if="loading">
                <TableCell colspan="8" class="text-center py-12">
                  <div class="flex flex-col items-center gap-3">
                    <div
                      class="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"
                    ></div>
                    <span class="text-muted-foreground">加载中...</span>
                  </div>
                </TableCell>
              </TableRow>
              <TableRow v-else-if="workflows.length === 0">
                <TableCell colspan="8" class="text-center py-12">
                  <div class="flex flex-col items-center gap-3">
                    <FilePlus class="h-12 w-12 text-muted-foreground/50" />
                    <div class="text-center">
                      <p class="text-muted-foreground">暂无工作流数据</p>
                      <p class="text-sm text-muted-foreground/70 mt-1">
                        点击上方按钮创建第一个工作流
                      </p>
                    </div>
                  </div>
                </TableCell>
              </TableRow>
              <WorkflowListItem
                v-for="workflow in workflows"
                :key="workflow.id"
                :workflow="workflow"
                @edit="handleEdit"
                @view-logs="handleViewLogs"
                @view-execution-info="handleViewExecutionInfo"
                @delete="showDeleteDialog"
              />
            </TableBody>
          </Table>
        </div>

        <div v-if="totalPages > 1" class="p-4 border-t bg-muted/20">
          <Pagination
            v-model="currentPage"
            v-model:page-size="pageSize"
            :total="total"
            @page-change="fetchWorkflows"
          />
        </div>
      </div>

      <ExecutionInfoDialog
        v-model:open="executionInfoDialogOpen"
        :instance-id="selectedInstanceId"
        :input-variables="selectedInputVariables"
        :output-properties="selectedOutputProperties"
      />

      <AlertDialog v-model:open="deleteDialogOpen">
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除</AlertDialogTitle>
            <AlertDialogDescription>
              确定要删除工作流"{{ workflowToDelete?.name }}"吗？此操作无法撤销。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel @click="deleteDialogOpen = false"
              >取消</AlertDialogCancel
            >
            <AlertDialogAction @click="handleDelete">
              确认删除
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  </div>
</template>
