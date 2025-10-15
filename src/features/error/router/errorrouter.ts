import { RouteRecordRaw } from 'vue-router';

/**
 * 错误页面路由配置
 */
const errorRoutes: RouteRecordRaw[] = [
  {
    path: '/error/404',
    name: 'NotFound',
    component: () => import('../views/NotFoundView.vue'),
    meta: {
      title: '页面未找到',
      requiresAuth: false,
      layout: 'error'
    }
  }
];

export default errorRoutes; 