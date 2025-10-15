import { RouteRecordRaw } from 'vue-router';
import { UserRole } from '@/features/login';

// 用户管理路由
const userManagementRoutes: Array<RouteRecordRaw> = [
  {
    path: '/admin/users',
    name: 'UserManagement',
    component: () => import('../views/UserManagementView.vue'),
    meta: {
      title: '用户管理',
      requiresAuth: true,
      requiredRole: UserRole.ADMIN,
      layout: 'admin'
    }
  }
];

export default userManagementRoutes; 