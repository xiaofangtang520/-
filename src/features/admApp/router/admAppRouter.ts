/**
 * 应用管理模块路由配置
 */
import { RouteRecordRaw } from 'vue-router'
import { AdmAppMainView, AdmAppListView, AdmAppDetailView, AdmAppCreateView } from '../views'

export const admAppRoutes: RouteRecordRaw[] = [
  {
    path: '/',
    component: AdmAppMainView,
    children: [
      {
        path: 'admin/app/list',
        name: 'appList',
        component: AdmAppListView,
        meta: { title: '应用列表' }
      },
      {
        path: 'admin/app/detail/:appId',
        name: 'appDetail',
        component: AdmAppDetailView,
        props: true,
        meta: { title: '应用详情' }
      },
      {
        path: 'admin/app/create',
        name: 'appCreate',
        component: AdmAppCreateView,
        meta: { title: '创建应用' }
      },
      {
        path: '',
        redirect: 'admin/app/list'
      }
    ]
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/admin/app/list'
  }
]

console.log('[admAppRouter] admAppRoutes 配置:', JSON.stringify(admAppRoutes, null, 2))

export default admAppRoutes 