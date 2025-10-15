import { RouteRecordRaw } from 'vue-router';
import { UserRole } from '@/features/login';

// 管理员仪表盘路由
const adminRoutes: Array<RouteRecordRaw> = [
  {
    path: '/admin/dashboard',
    name: 'AdminDashboard',
    component: () => import('../views/AdminDashboardView.vue'),
    meta: {
      title: '管理控制台',
      requiresAuth: true,
      requiredRole: UserRole.ADMIN,
      layout: 'admin'
    }
  }
];

export default adminRoutes; 