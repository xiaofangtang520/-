/**
 * 仪表盘模块路由配置
 */
import { RouteRecordRaw } from 'vue-router'
import { AdmDashMainView } from '../views'

export const admDashRoutes: RouteRecordRaw[] = [
  {
    path: '/',
    component: AdmDashMainView
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/'
  }
]

console.log('[admDashRouter] admDashRoutes 配置:', JSON.stringify(admDashRoutes, null, 2))

export default admDashRoutes 