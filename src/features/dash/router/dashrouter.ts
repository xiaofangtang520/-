import { RouteRecordRaw } from 'vue-router';

/**
 * 控制台模块路由配置
 */
const dashboardRoutes: RouteRecordRaw[] = [
  {
    path: '/dashboard/',
    name: 'Dashboard',
    component: () => import('../views/dashView.vue'),
    meta: {
      title: '控制台',
      requiresAuth: true,
      layout: 'default'
    }
  },
  {
    path: '/',
    name: 'Root',
    component: () => import('../views/dashView.vue'),
    meta: {
      title: '控制台',
      requiresAuth: false 
    }
  },
  {
    path: '/home',
    name: 'HomeRedirect',
    redirect: '/dashboard/',
    meta: {
      requiresAuth: true
    }
  }
];

export default dashboardRoutes; 