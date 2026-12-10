import { createRouter, createWebHashHistory } from 'vue-router'

const router = createRouter({
  // hash 模式：无需服务端配置，dist/index.html 可直接双击打开
  history: createWebHashHistory(),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('../views/Home.vue')
    },
    {
      path: '/aiwenming',
      name: 'aiwenming',
      component: () => import('../views/Ownership.vue')
    }
  ]
})

export default router
