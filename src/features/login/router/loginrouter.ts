/**
 * 登录模块路由定义
 */

import { RouteRecordRaw } from 'vue-router'
// 使用直接导入，确保组件被正确加载
import LoginView from '../views/loginLoginView.vue'

/**
 * 处理路由懒加载的错误
 */
export function safeLazyLoad(importFn: () => Promise<any>): () => Promise<any> {
  return () => importFn().catch((error: Error) => {
    console.error('【登录模块】组件加载失败:', error);
    return import('../../../features/error/views/NotFoundView.vue');
  });
}

// 定义登录模块的路由
const loginRoutes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'loginRoot',
    component: LoginView
  },
  {
    path: '/login',
    name: 'login',
    component: LoginView,
    alias: ['/login/']
  },
  // 通配符路由
  {
    path: '/:pathMatch(.*)*',
    name: 'loginFallback',
    component: LoginView
  }
];

// 导出路由配置
export const safeLoginRoutes = loginRoutes;
export default loginRoutes; 