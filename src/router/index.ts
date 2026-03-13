import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      redirect: '/workflows',
    },
    {
      path: '/workflows',
      name: 'WorkflowList',
      component: () => import('@/views/WorkflowList.vue'),
    },
    {
      path: '/workflows/:id',
      name: 'WorkflowEditor',
      component: () => import('@/views/WorkflowEditor.vue'),
    },
    {
      path: '/workflows/:id/executions',
      name: 'ExecutionList',
      component: () => import('@/views/ExecutionList.vue'),
    },
    {
      path: '/executions/:id',
      name: 'ExecutionDetail',
      component: () => import('@/views/ExecutionDetail.vue'),
    },
  ],
})

export default router
