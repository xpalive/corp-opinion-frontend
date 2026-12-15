import { createRouter, createWebHistory } from 'vue-router'
import type { RouteComponent } from 'vue-router'
import { defineComponent, h } from 'vue'
import { routerRecordService } from '@/api/router.api'
import type { RouterRecord } from '@/types/router.type'

const viewModules = import.meta.glob('@/views/**/*.vue')

// 页面文件尚未创建时的占位组件，保证菜单点击后仍能正常跳转
const createPlaceholder = (title: string): RouteComponent =>
  defineComponent({
    name: 'PlaceholderPage',
    setup: () => () =>
      h('div', { style: { padding: '24px', color: '#909399' } }, `「${title}」页面开发中...`),
  })

const loadView = (str: string, title: string): (() => Promise<RouteComponent>) => {
  // 注意路径匹配格式，glob 返回的 key 一般是 /src/views/xxx.vue
  const key = `/src/views/${str}.vue`
  const loader = viewModules[key] as (() => Promise<RouteComponent>) | undefined
  // 页面文件不存在时返回占位组件，避免菜单跳转报错
  return loader ?? (() => Promise.resolve(createPlaceholder(title)))
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      redirect: '/welcome',
    },
    // {
    //   path: '/dashboard',
    //   name: 'dashboard',
    //   component: loadView('dashboard/dashboard-page', '企业舆情'),
    // }
  ],
})

const registerRoute = (routerData: RouterRecord) => {
  if (routerData.children?.length) {
    routerData.children.forEach(registerRoute)
    return
  }
  if (!routerData.filePath) return
  router.addRoute({
    path: routerData.path,
    name: routerData.name,
    component: loadView(routerData.filePath, routerData.nameZh),
  })
}

// 命名导出
export const loadRouterData = async () => {
  const list = await routerRecordService.list()
  list.forEach(registerRoute)
}

// 默认导出
export default router
